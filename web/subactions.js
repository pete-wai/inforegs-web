// Parent route outcomes and sub-activity outcomes are separate decisions.
export const choices = {
  enter: "Review tasks",
  done: "Mark reviewed",
  yes: "Yes",
  no: "No",
  required: "Assessment required",
  out_of_scope: "Out of scope",
  unknown: "Unknown",
  blocked: "Blocked",
};

export function indexNodes(nodes) {
  const byId = new Map(),
    children = new Map();
  for (const node of nodes) {
    byId.set(node.id, node);
    if (!children.has(node.parent)) children.set(node.parent, []);
    children.get(node.parent).push(node);
  }
  return { byId, children };
}

export function options(node, after = false) {
  const t = node.transitions;
  if (after) return ["required", "out_of_scope", "unknown", "blocked"];
  if (t.enter) return ["enter", "blocked"];
  if (t.yes) return ["yes", "no", "unknown", "blocked"];

  return ["done", "blocked"];
}

export function reviewedCount(review) {
  return review.trail.filter(([, , answer]) => answer !== "enter").length;
}

export function startReview(first) {
  return { id: first, after: false, trail: [] };
}

export function follow(tree, review, answer) {
  let node = tree.byId.get(review.id);
  if (!node || review.stop || !options(node, review.after).includes(answer))
    throw Error("Invalid sub-activity outcome");
  let target = node.transitions[answer];
  if (target === "$hold") {
    review.hold = answer;
    return;
  }
  delete review.hold;
  review.trail.push([review.id, review.after, answer]);
  review.after = false;
  // Only unwind completed containers. Never skip an unanswered decision.
  while (target === "$return") {
    node = tree.byId.get(node.parent);
    if (!node) {
      target = "$return_step";
      break;
    }
    if (node.decision_after_children) {
      review.id = node.id;
      review.after = true;
      return;
    }
    target = node.transitions.done;
  }
  if (target.startsWith("$")) review.stop = target;
  else review.id = target;
}

export function back(review) {
  if (!review.trail.length) return;
  delete review.hold;
  delete review.stop;
  [review.id, review.after] = review.trail.pop();
}

export function detailPart(id) {
  return id === "tailor.catalog" || id.startsWith("tailor.catalog.")
    ? "catalog"
    : id.split(".")[0];
}
export function part(node) {
  return node.control_id ? "catalog" : node.id.split(".")[0];
}
