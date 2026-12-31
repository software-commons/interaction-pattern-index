# Which draft was saved?

Open [index.html](index.html) in a browser with JavaScript enabled. Keep
`lab.css`, `model.js` and `lab.js` beside it. The page needs no server, packages
or internet connection. Use the invented ferry notes or type another fictional
message. Reset clears the draft history and returns to the first note.

This is a synthetic, unqualified exercise. All handoffs and replies are manual.
The page holds the drafts in memory and performs no remote writes or persistent
saves. A commit describes one simulated request. The exercise makes no finding
about a product, a group of users or the effectiveness of the feedback.

## Predict the status before each reply

1. Choose **Send save** and **Hand off**. The copy says noon.
2. Choose **Change example**. The editor now says dusk. Which text would a
   success for request 1 confirm?
3. Choose **Deliver success**. Check both labels. Request 1 is committed.
   Revision 2 is unsaved. The two labels answer different questions.
4. Send the dusk draft, hand it off and deliver success. The matching revision
   now shows **Saved**.

For the opposite arrival order, reset and choose **Load two pending saves**.
Deliver success to request 2, then failure to request 1. Read the reply numbers
in the list. They show arrival order even though requests stay newest first.
The failure cannot remove the confirmation for revision 2.

## Try a different ending

- **Cancel before handoff.** Send a save. Choose **Cancel** or press Escape
  while focused on either button for that queued request. The draft remains
  editable. Send again and hand it off. Escape now leaves that request pending.
- **Retry a failure.** Deliver failure to the current request. Choose **Retry
  save**. Compare the two copies. A retry keeps the revision and takes a new
  request number. Choose **Late success** on the failed attempt. The retry
  stays pending until you hand it off and give it its own reply.
- **Run out of retries.** Fail the original and both retries. The text remains
  visible. Make an edit to begin a fresh revision.

Use a pointer or Tab and Shift+Tab to reach controls. Use Enter or Space on a
button. **Change example** cycles through three notes without typing. Sending
moves focus to the new request. Handoff moves it to the reply choices.

## Rules for this example

The first edit after sending starts a new revision. Further edits share that
revision until the next send. Even restoring the exact text cannot restore a
previous revision number. Each send freezes the text shown in its request.
Only a successful reply for the current revision's latest attempt can set the
editor to **Saved**.

The model allows one initial handoff and two retry handoffs per revision.
Cancelling a queued request uses none of that budget. A failed attempt can
receive one extra simulated reply once a retry starts. That extra reply tests
the handling of stale feedback and cannot reopen the failed attempt.

These choices illustrate questions in
[cancel-pending](../../fixtures/cancel-pending/knowledge.json),
[confirm-saved](../../fixtures/confirm-saved/knowledge.json) and
[recover-save](../../fixtures/recover-save/knowledge.json).
The lesson uses a manual handoff in place of a clock and adds its own request
numbers and reply ordering. It does not run or qualify the fixtures. It leaves
actual server ordering, conflict resolution and persistence outside the model.

## Check the transitions

From this folder, run `node --test model.test.js` with Node.js. The tests call
the same [transition functions](model.js) as the page. They cover the handoff
boundary, changes to the draft, both delivery orders, stale replies and the
retry budget. Node.js is only needed for these checks.

See the project [NOTICE](../../NOTICE) for credits and terms.
