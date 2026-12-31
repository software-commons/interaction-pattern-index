"use strict";

// Classic script so the lesson can run from a local folder. No timers or I/O.
const SaveModel = (() => {
  const retryLimit = 2;
  const samples = [
    "The ferry leaves at noon.",
    "The ferry leaves at dusk.",
    "The ferry leaves at sunrise."
  ];

  function start() {
    return { text: samples[0], revision: 1, requests: [], replies: 0 };
  }

  function current(state) {
    // Requests are in send order. Each revision occupies a contiguous block.
    const latest = state.requests.at(-1);
    return latest?.revision === state.revision ? latest : undefined;
  }

  function submission(state) {
    const latest = current(state);
    if (!state.text.trim() || (latest && !["failed", "cancelled"].includes(latest.phase))) {
      return null;
    }
    // A cancelled request never crossed the handoff, so it costs no retry.
    const retry = latest ? latest.retry + Number(latest.phase === "failed") : 0;
    return retry <= retryLimit ? { retry } : null;
  }

  function canReplay(state, request) {
    // Demonstrate a second, contradictory or duplicate reply for an old attempt.
    return request.phase === "failed" && !request.late &&
      state.requests[request.id]?.revision === request.revision;
  }

  function step(state, action, value) {
    if (action === "edit") {
      if (typeof value !== "string" || state.text === value) return state;
      // Group edits until the next snapshot. Reverting text cannot revive a sent ID.
      return { ...state, text: value, revision: state.revision + Number(!!current(state)) };
    }
    if (action === "send") {
      const next = submission(state);
      if (!next) return state;
      const request = {
        id: state.requests.length + 1, revision: state.revision, text: state.text,
        phase: "queued", retry: next.retry
      };
      return { ...state, requests: [...state.requests, request] };
    }

    if (!Number.isInteger(value)) return state;
    const request = state.requests[value - 1];
    if (!request) return state;
    let replies = state.replies;
    let update;
    if (request.phase === "queued" && (action === "cancel" || action === "handoff")) {
      update = { phase: action === "cancel" ? "cancelled" : "waiting" };
    } else if (request.phase === "waiting" && (action === "success" || action === "failure")) {
      update = { phase: action === "success" ? "committed" : "failed", reply: ++replies };
    } else if ((action === "late-success" || action === "late-failure") && canReplay(state, request)) {
      update = { late: { result: action.slice(5), reply: ++replies } };
    } else {
      return state;
    }
    const requests = state.requests.slice();
    requests[value - 1] = { ...request, ...update };
    return { ...state, requests, replies };
  }

  return { start, step, current, submission, canReplay, retryLimit, samples };
})();

if (typeof module === "object") module.exports = SaveModel;
