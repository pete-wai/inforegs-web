import { reviewedCount } from "./subactions.js";

// One transition per deliberate action. Never traverse a cycle automatically.
export const outcomes = {
  done: "Work complete",
  yes: "Yes",
  no: "No",
  continue: "Continue",
  change: "Change",
  retire: "Retire",
  in_scope: "In scope",
  coverage_verified: "Coverage verified",
  coverage_missing: "Coverage missing",
  excluded: "Excluded",
  unknown: "Unknown",
  repeat: "Repeat",
  blocked: "Blocked",
};
export const groups = {
  services: "Offering",
  reuse: "Offering",
  sponsorship: "Offering",
  tenant: "Integration",
  notify: "Authorized use",
  cloudwatch: "Active offering",
};
export function initial() {
  return {
    current: null,
    records: {},
    batches: {},
    history: [],
    interrupted: null,
    message: "",
  };
}

export function keyOf({ id, item }) {
  return item ? id + "/" + item : id;
}
export function open(state, id, item = 1) {
  const group = groups[id];
  if (group) {
    const batch = (state.batches[group] ??= []);
    batch[item - 1] = id;
  }
  state.current = { id, item: group ? item : 0 };
}
export function addItem(state, repeatTarget) {
  const { id } = state.current;
  const group = groups[id];
  if (group)
    open(
      state,
      repeatTarget ?? (group === "Offering" ? "services" : id),
      state.batches[group].length + 1,
    );
}
export function interrupt(state) {
  if (state.current?.id === "urgent" || state.interrupted) return;
  state.interrupted = state.current;
  open(state, "urgent");
  state.message =
    "Use your agency’s response channels. Keep all incident details outside this guide.";
}
export function choose(state, steps, answer) {
  const key = keyOf(state.current);
  const { id } = state.current;
  const target = steps[id].transitions[answer];
  if (!target) throw Error("Invalid outcome");
  if (answer === "repeat") {
    state.message = "";
    addItem(state, target);
    return;
  }
  if (
    steps[id].inherited_from &&
    state.records[steps[id].inherited_from]?.outcome !== "yes"
  ) {
    throw Error("Resolve the inherited question first.");
  }
  state.message = "";
  if (
    id === "sorn" &&
    state.records.sorn?.outcome !== answer &&
    state.records.rights
  ) {
    state.records.rights = { review: true };
  }
  const record = (state.records[key] = { answer });
  if (target === "$hold" || target === "$investigate") {
    state.message =
      target === "$hold"
        ? "This decision remains open. Browse ahead or return when you know the answer."
        : "Escalate and investigate immediately. Keep this decision open until the facts are known.";
    return;
  }
  if (answer === "blocked" || answer === "coverage_missing") {
    advance(state, steps);
  } else {
    record.pending = true;
  }
}

export function advance(state, steps) {
  const current = state.current;
  const { id, item } = current;
  const record = state.records[keyOf(current)];
  const { answer } = record;
  const target = steps[id].transitions[answer];
  const key = keyOf(current);
  const review = state.reviews?.[key];
  if (review && review.stop !== "$return_step" && answer !== "blocked")
    throw Error("Sub-activity review still open");
  if (
    !target ||
    ["$investigate", "$hold"].includes(target) ||
    (!record.pending && !["blocked", "coverage_missing"].includes(answer))
  ) {
    throw Error("Decision still open");
  }
  delete record.pending;
  record.outcome = answer;
  record.confirmed = !["blocked", "coverage_missing"].includes(answer);
  const entry = { ...current, answer };
  if (review?.stop === "$return_step") entry.reviewed = reviewedCount(review);
  delete state.reviews?.[key];
  state.history.push(entry);
  if (answer === "blocked") {
    state.message =
      id === "facility"
        ? "Stop before award. Remove the cloud dependency or reassess the design under the cloud route. Your contractor route is unchanged."
        : "Stop the affected work. Revisit this activity before continuing.";
  }
  if (target === "$end") {
    state.current = null;
    state.message =
      "Retirement reached. This walkthrough records no official approval.";
    return;
  }
  if (target === "$resume") {
    state.current = state.interrupted || { id: "evaluate", item: 0 };
    state.interrupted = null;
    state.message = "Resuming after containment and reassessment.";
    return;
  }
  if (id === "urgent" && answer === "no") state.interrupted = null;

  const group = groups[id];
  if (group && groups[target] !== group) {
    const batch = state.batches[group];
    // Blocked work stays attached to this item when the reader returns.
    if (answer !== "blocked") {
      batch[item - 1] = null;
      const pending = batch.findIndex(Boolean);
      if (pending >= 0) {
        open(state, batch[pending], pending + 1);
        state.message =
          "Resolve the remaining " +
          group.toLowerCase() +
          " before continuing.";
        return;
      }
    }
  }
  if (groups[target] && groups[target] !== group) {
    // On a new pass, require a fresh review for each known dependency.
    const nextGroup = groups[target];
    const batch = (state.batches[nextGroup] ??= []);
    if (batch.length && batch.every((x) => !x)) {
      batch.fill(target);
      for (const [key, value] of Object.entries(state.records)) {
        if (groups[key.split("/")[0]] === nextGroup) value.review = true;
      }
    }
    const pending = batch.findIndex(Boolean);
    open(state, batch[pending] || target, pending < 0 ? 1 : pending + 1);
  } else {
    open(state, target, item || 1);
  }
}
