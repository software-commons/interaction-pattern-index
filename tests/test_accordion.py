"""Check the historical accordion snapshot offline. Never fetch a source here."""

from datetime import datetime
from hashlib import sha256
import json
from pathlib import Path
import unittest

from jsonschema import Draft202012Validator

ROOT = Path(__file__).resolve().parents[1]
COVERAGE = ROOT / "registry/coverage"
SOURCES = {
    "pattern": ("support", "w3c-apg-note-2021", "2021/NOTE-wai-aria-practices-1.2-20211129"),
    "status": ("context", "w3c-apg-retirement-2022", "2022/NOTE-wai-aria-practices-1.2-20220519"),
}
POINTER = "fda7cfa6f08d45408b57fe1d7c45a5f0"
CASES = {
    "apg-2021-open": ("b31085f1062d4d4ba0e3414604635522", "one-panel-maximum",
                      "target-visible-and-expanded-true-prior-panel-collapsed"),
    "apg-2021-close": ("f15064a9ffef4d9da9592c898a0c87f7", "direct-collapse-available",
                       "target-hidden-and-expanded-false"),
    "apg-2021-held": ("aac92e6fd804469eb9d0a42322dfd8ec", "direct-collapse-unavailable",
                      "header-expanded-true-and-disabled-true"),
}


def validate(name, data):
    path = ROOT / f"schemas/domain/interaction-{name}.schema.json"
    schema = json.loads(path.read_bytes())
    Draft202012Validator.check_schema(schema)
    Draft202012Validator(schema).validate(data)


def ref(kind, name):
    return {"kind": kind, "id": name, "revision": 1}


class AccordionTests(unittest.TestCase):
    def setUp(self):
        self.frozen = (COVERAGE / "snapshots/accordion-01.json").read_bytes()
        self.snapshot = json.loads(self.frozen)
        evidence = self.snapshot["evidence"]
        self.digests = {entry["path"]: entry["sha256"] for entry in evidence}
        self.assertEqual(len(evidence), len(self.digests))

    def checked(self, path):
        data = (ROOT / path).read_bytes()
        self.assertEqual(sha256(data).hexdigest(), self.digests[path], path)
        return data

    def record(self, kind, name):
        data = json.loads(self.checked(f"sces/records/{kind}/{name}--1.json"))
        self.assertEqual({k: data[k] for k in ("kind", "id", "revision")}, ref(kind, name))
        return data

    def test_current_snapshot(self):
        # Change this pointer when a new snapshot supersedes the initial one.
        self.assertEqual((COVERAGE / "current.json").read_bytes(), self.frozen)

    def test_open_questions(self):
        validate("coverage", self.snapshot)
        self.assertEqual(self.snapshot["study_base"], "4c0ed64e79b33fe1ac5175956cee31083206bf42")
        frame, = self.snapshot["frames"]
        self.assertEqual(frame["task"], "accordion-01")
        self.assertEqual(frame["cutoff"], "2026-12-31T06:21:33Z")
        subjects = {case[0] for case in CASES.values()}
        self.assertEqual(len(subjects), 3)
        self.assertNotIn(POINTER, subjects)
        self.assertCountEqual(frame["planned"], subjects | {POINTER})
        self.assertEqual(frame["unresolved"], [POINTER])
        fields = ("open", "examined", "documented_revisions", "admitted", "qualified")
        self.assertEqual(tuple(frame[k] for k in fields), (4, 4, 3, 0, 0))
        for uid in frame["planned"]:
            lead = json.loads(self.checked(f"registry/candidates/{uid}.json"))
            validate("lead", lead)
            self.assertEqual((lead["id"], lead["task"]), (uid, frame["task"]))
            self.assertLessEqual(datetime.fromisoformat(lead["recorded_at"]),
                                 datetime.fromisoformat(frame["cutoff"]))
        # Four leads, two publications, a claim and four links or checks per case, two traces.
        self.assertEqual(len(self.digests), 4 + 2 + 5 * len(CASES) + 2)

    def test_state_and_input_are_distinct(self):
        for name, (subject, configuration, value) in CASES.items():
            with self.subTest(claim=name):
                claim = self.record("claim", name)
                self.assertEqual((claim["subject"], claim["value"]), (subject, value))
                self.assertEqual((claim["category"], claim["modality"], claim["predicate"]),
                                 ("documented", "descriptive", "identity"))
                self.assertTrue(claim["conditions"] and claim["limitations"])
                scope = dict(edition="note-2021-11-29", guide="wai-aria-practices-1.2",
                             retirement="note-2022-05-19", pattern="accordion", target="header-button",
                             configuration=configuration, state="expanded", modality="programmatic-state")
                if name != "apg-2021-held":
                    scope.update(modality="keyboard", input="enter-or-space", focus="header-button")
                if name == "apg-2021-open":
                    scope.update({"other-panel": "expanded", "state": "collapsed"})
                self.assertEqual(claim["scope"], scope)

    def test_notice_supplies_context_only(self):
        for suffix, (relation, source, dated) in SOURCES.items():
            doc = self.record("source", source)
            self.assertEqual(doc["locator"], f"https://www.w3.org/TR/{dated}/")
            for name in CASES:
                link = self.record("dependency", f"{name}-{suffix}")
                self.assertEqual(link["claim"], ref("claim", name))
                self.assertEqual(link["basis"], ref("source", source))
                self.assertEqual(link["relation"], relation)
                self.assertEqual(link["citation"]["modality"], "descriptive")

    def test_independent_inspections(self):
        executions, captures = set(), set()
        for stage, phase in [("research", "research"), ("review", "independent-review")]:
            path = f"sces/artifacts/accordion-01/{stage}.jsonl"
            events = [json.loads(line) for line in self.checked(path).splitlines()]
            execution = events[0]["execution"]
            executions.add(execution)
            captures.update(event["capture"] for event in events)
            for name in CASES:
                check = self.record("verification", f"{name}-{stage}")
                self.assertEqual(check["phase"], phase)
                self.assertEqual(check["claim"], ref("claim", name))
                self.assertEqual(check["claim_sha256"], self.digests[f"sces/records/claim/{name}--1.json"])
                self.assertEqual(check["run"]["execution"], execution)
                self.assertEqual(check["run"]["trace"], dict(path=path, sha256=self.digests[path]))
                expected = []
                for suffix, (_, source, dated) in SOURCES.items():
                    event, = [e for e in events if e["source"] == ref("source", source)]
                    self.assertEqual(event["execution"], execution)
                    self.assertEqual(event["event"], "direct-inspection")
                    self.assertEqual(event["locator"], f"https://www.w3.org/TR/{dated}/")
                    if stage == "review":
                        self.assertRegex(event["sha256"], "^[a-f0-9]{64}$")
                    else:
                        self.assertNotIn("sha256", event)
                    receipt = {k: v for k, v in event.items() if k not in ("event", "execution")}
                    expected.append(dict(receipt, dependency=ref("dependency", f"{name}-{suffix}")))
                self.assertCountEqual(check["acquisitions"], expected)
        self.assertEqual((len(executions), len(captures)), (2, 4))
