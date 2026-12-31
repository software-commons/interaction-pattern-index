"use strict";

(() => {
  const { start, step, current, submission, canReplay, retryLimit, samples } = SaveModel;
  const byId = id => document.getElementById(id);
  const draft = byId("draft");
  const list = byId("requests");
  const send = byId("send");
  const pair = byId("pair");
  const states = {
    queued: "Pending", waiting: "Pending", failed: "Failed",
    cancelled: "Cancelled", committed: "Committed"
  };
  let state = start();

  function explain(action, request) {
    const latest = current(state);
    const revision = `Revision ${state.revision}`;
    const pending = latest && ["queued", "waiting"].includes(latest.phase);
    const verdict = latest?.phase === "committed"
      ? `${revision} is saved.`
      : pending ? `${revision} is pending.` : `${revision} is unsaved.`;
    let reason;
    if (action === "pair") {
      reason = "Both copies are waiting. Try delivering success to request 2 and then failure to request 1.";
    } else if (action.startsWith("late-")) {
      reason = `Ignored a late ${request.late.result} for request ${request.id}. That attempt already failed. The retry has its own request number.`;
    } else if (request && request !== latest) {
      reason = `Request ${request.id} ${({
        committed: "committed", failed: "failed", cancelled: "was cancelled", waiting: "passed handoff"
      })[request.phase]}. It belongs to revision ${request.revision}, so it cannot change the status of revision ${state.revision}.`;
    } else if (!state.text.trim()) {
      reason = "Type an invented note or choose Change example to send a save.";
    } else if (!latest) {
      reason = state.requests.length
        ? "You edited the draft. Earlier requests still hold their original text. Try delivering a reply or sending this revision."
        : "Send a save to freeze a copy. You can still edit the draft while the copy waits.";
    } else if (latest.phase === "queued") {
      reason = `Request ${latest.id} holds a copy. Cancel before handoff, or hand it off and choose the reply.`;
    } else if (latest.phase === "waiting") {
      reason = "Handoff closed the cancellation window. Deliver a reply or change the draft while you wait.";
    } else if (latest.phase === "cancelled") {
      reason = "The request stopped before handoff. Your draft is still here. Send it again or make an edit.";
    } else if (latest.phase === "failed") {
      reason = submission(state)
        ? "The save failed. Retry the same revision with a new request number, or edit the draft."
        : "Both retries failed. Your text is still here. Edit the draft to start a new revision.";
    } else {
      reason = `Request ${latest.id} committed revision ${latest.revision}. It matches the current draft. Edit the text to start another revision.`;
    }
    const note = byId("reason");
    if (byId("verdict").textContent !== verdict) byId("verdict").textContent = verdict;
    if (note.textContent !== reason) note.textContent = reason;
  }

  function element(tag, text, className) {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function requestRow(request) {
    const { id, phase, text, revision, reply, late, retry } = request;
    const row = element("li", "", "request");
    row.dataset.id = id;
    const heading = element("h3", `Request ${id}`);
    heading.id = `request-${id}`;
    row.setAttribute("aria-labelledby", heading.id);
    heading.append(element("span", ` · Revision ${revision}${retry ? " · Retry " + retry : ""}`));
    const badge = element("span", states[phase], "tag");
    badge.dataset.phase = phase;
    const top = element("div", "", "split");
    top.append(heading, badge);
    const copy = element("p", text, "copy");
    copy.dir = "auto";
    row.append(top, copy);

    const buttons = element("div", "", "buttons");
    function control(action, label) {
      const button = element("button", label);
      button.type = "button";
      button.dataset.action = action;
      button.setAttribute("aria-label", `${label} for request ${id}`);
      buttons.append(button);
      return button;
    }
    if (phase === "queued") {
      row.append(element("p", "Before handoff. Press Escape here to cancel."));
      control("handoff", "Hand off");
      control("cancel", "Cancel").setAttribute("aria-keyshortcuts", "Escape");
    } else if (phase === "waiting") {
      row.append(element("p", "After handoff. Waiting for a reply."));
      control("success", "Deliver success");
      control("failure", "Deliver failure");
    } else if (phase === "cancelled") {
      row.append(element("p", "Stopped before handoff."));
    } else {
      row.append(element("p", `Reply ${reply} · ${phase === "failed" ? "Save error" : "Success"}`));
      if (late) {
        row.append(element("p", `Reply ${late.reply} · Late ${late.result} ignored`));
      } else if (canReplay(state, request)) {
        row.append(element("p", "A retry has started. Try a second reply to this failed request."));
        control("late-success", "Late success");
        control("late-failure", "Late failure");
      }
    }
    if (buttons.childElementCount) row.append(buttons);
    return row;
  }

  function render(action, id) {
    const latest = current(state);
    const next = submission(state);
    if (draft.value !== state.text) draft.value = state.text;
    byId("revision").textContent = `Revision ${state.revision}`;
    byId("status").textContent = latest?.phase === "committed" ? "Saved" : states[latest?.phase] || "Unsaved";
    byId("status").dataset.phase = latest?.phase || "";
    send.disabled = !next;
    send.firstElementChild.textContent = next?.retry ? `Retry save (${next.retry}/${retryLimit})` : "Send save";
    explain(action, Number.isInteger(id) ? state.requests[id - 1] : undefined);

    byId("empty").hidden = !!state.requests.length;
    pair.hidden = state.text !== samples[0];
    byId("empty").querySelector("p").textContent = pair.hidden
      ? "Send the current draft to see a copy here."
      : "Send the current draft or start with two revisions waiting for replies.";
    if (action === "edit") return;
    const pending = state.requests.filter(q => q.phase === "queued" || q.phase === "waiting");
    byId("count").textContent = `${pending.length} pending`;
    list.replaceChildren(...state.requests.slice().reverse().map(requestRow));
  }

  function run(action, value) {
    if (action === "reset") {
      state = start();
    } else if (action === "pair") {
      const first = step(step(start(), "send"), "handoff", 1);
      state = step(step(step(first, "edit", samples[1]), "send"), "handoff", 2);
    } else {
      const next = step(state, action, value);
      if (next === state) return;
      state = next;
    }
    render(action, value);
    // The triggering request button may have been removed. Keep the next action reachable.
    if (action === "send" || action === "pair") {
      list.querySelector("button").focus();
    } else if (action === "handoff") {
      list.querySelector(`[data-id="${value}"] button`).focus();
    } else if (action === "reset") {
      draft.focus();
    } else if (action !== "edit") {
      (send.disabled ? byId("change") : send).focus();
    }
  }

  draft.addEventListener("input", () => run("edit", draft.value));
  byId("change").addEventListener("click", () => {
    run("edit", samples[(samples.indexOf(state.text) + 1) % samples.length]);
  });
  send.addEventListener("click", () => run("send"));
  pair.addEventListener("click", () => run("pair"));
  byId("reset").addEventListener("click", () => run("reset"));
  list.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (button) run(button.dataset.action, Number(button.closest("li").dataset.id));
  });
  list.addEventListener("keydown", event => {
    if (event.key !== "Escape" || event.repeat || event.isComposing) return;
    const row = event.target.closest("li");
    if (row?.querySelector('[data-action="cancel"]')) {
      event.preventDefault();
      run("cancel", Number(row.dataset.id));
    }
  });
  render("start");
})();
