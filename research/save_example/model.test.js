"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { start, step, current, submission, canReplay } = require("./model.js");

function play(initial, ...events) {
  return events.reduce((state, [action, value]) => step(state, action, value), initial);
}

const queued = step(start(), "send");
const waiting = step(queued, "handoff", 1);
const failed = step(waiting, "failure", 1);
const retry = step(failed, "send");

test("only handoff opens delivery and closes cancellation", () => {
  assert.equal(step(queued, "send"), queued);
  for (const action of ["success", "failure"]) {
    assert.equal(step(queued, action, 1), queued);
  }
  const cancelled = step(queued, "cancel", 1);
  assert.equal(current(cancelled).phase, "cancelled");
  assert.equal(cancelled.text, queued.text);
  for (const action of ["handoff", "success", "failure", "late-success"]) {
    assert.equal(step(cancelled, action, 1), cancelled);
  }
  assert.equal(step(waiting, "cancel", 1), waiting);
  assert.equal(step(waiting, "handoff", 1), waiting);
  assert.equal(step(waiting, "success", 99), waiting);
  assert.equal(step(waiting, "success", "1"), waiting);
  assert.equal(current(step(cancelled, "send")).retry, 0);
});

test("an older commit cannot save edited text, even after a round trip", () => {
  const edited = play(queued, ["edit", "A different ferry"], ["edit", queued.text]);
  assert.equal(edited.revision, 2);
  const done = play(edited, ["handoff", 1], ["success", 1]);
  assert.equal(done.requests[0].phase, "committed");
  assert.equal(done.requests[0].revision, 1);
  assert.equal(current(done), undefined);
  assert.deepEqual(submission(done), { retry: 0 });
  assert.equal(current(queued).phase, "queued");
  assert.equal(submission(step(queued, "edit", "  ")), null);
});

test("all reply combinations preserve the current revision in either order", () => {
  const pair = play(waiting, ["edit", "B"], ["send"], ["handoff", 2]);
  for (const first of ["failure", "success"]) {
    for (const second of ["failure", "success"]) {
      for (const order of [[1, 2], [2, 1]]) {
        const actions = [null, first, second];
        const interim = step(pair, actions[order[0]], order[0]);
        if (order[0] === 1) assert.equal(current(interim).phase, "waiting");
        const done = step(interim, actions[order[1]], order[1]);
        assert.equal(current(done).phase, second === "success" ? "committed" : "failed");
        assert.equal(done.requests[0].phase, first === "success" ? "committed" : "failed");
        assert.deepEqual(done.requests.map(q => q.reply), order);
        assert.equal(done.text, "B");
        assert.equal(done.requests[0].text, waiting.text);
      }
    }
  }
});

test("a failure preserves the visible draft and a retry creates a new attempt", () => {
  assert.equal(failed.text, queued.text);
  assert.equal(current(retry).text, failed.text);
  assert.equal(current(retry).revision, 1);
  assert.equal(current(retry).id, 2);
  assert.equal(current(retry).phase, "queued");
  assert.equal(current(retry).retry, 1);
  assert.equal(canReplay(failed, current(failed)), false);
  assert.equal(canReplay(retry, retry.requests[0]), true);
  assert.equal(step(retry, "success", 1), retry);
  assert.equal(step(retry, "late-success", 2), retry);
  for (const outcome of ["late-success", "late-failure"]) {
    for (const attempt of [retry, step(retry, "handoff", 2),
      play(retry, ["handoff", 2], ["success", 2]), play(retry, ["handoff", 2], ["failure", 2])]) {
      const late = step(attempt, outcome, 1);
      assert.equal(current(late), current(attempt));
      assert.equal(late.requests[0].phase, "failed");
      assert.equal(late.requests[0].late.reply, attempt.replies + 1);
      assert.equal(step(late, outcome, 1), late);
    }
  }
});

test("two retries per revision, with no charge for cancellation", () => {
  const next = play(retry, ["cancel", 2], ["send"], ["handoff", 3], ["failure", 3]);
  assert.deepEqual(submission(next), { retry: 2 });
  const exhausted = play(next, ["send"], ["handoff", 4], ["failure", 4]);
  assert.equal(step(exhausted, "send"), exhausted);
  assert.equal(exhausted.text, queued.text);
  assert.equal(submission(exhausted), null);
  const fresh = play(exhausted, ["edit", "A new revision"], ["send"]);
  assert.equal(current(fresh).retry, 0);
  assert.equal(current(fresh).revision, 2);
});
