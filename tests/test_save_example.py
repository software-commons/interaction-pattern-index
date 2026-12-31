"""Keep the unqualified lesson usable from an unpacked copy."""

from html.parser import HTMLParser
from pathlib import Path
import shutil
import subprocess
import unittest

LESSON = Path(__file__).resolve().parents[1] / "research/save_example"


class Assets(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.policies = []

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        for key in ("href", "src"):
            if key in values:
                self.links.append((tag, values[key]))
        if values.get("http-equiv") == "Content-Security-Policy":
            self.policies.append(values["content"])


class SaveExampleTests(unittest.TestCase):
    def test_local_assets_in_dependency_order(self):
        page = Assets()
        page.feed((LESSON / "index.html").read_text(encoding="utf-8"))
        page.close()
        self.assertEqual(page.links, [("link", "lab.css"), ("script", "model.js"), ("script", "lab.js")])
        for _, link in page.links:
            self.assertTrue((LESSON / link).is_file())
        self.assertEqual(page.policies, ["default-src 'none'; script-src 'self'; style-src 'self'; "
                                         "base-uri 'none'; form-action 'none'"])

    @unittest.skipUnless(shutil.which("node"), "Use Node.js to run the lesson model tests")
    def test_transitions(self):
        result = subprocess.run([shutil.which("node"), "--test", "model.test.js"], cwd=LESSON,
                                capture_output=True, timeout=30)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
