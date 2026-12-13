import {
  indexNodes,
  detailPart,
  options,
  choices,
  startReview,
  reviewedCount,
  follow,
  back,
} from "./subactions.js";

const kinds = {
  set: "Group",
  implementation: "Implementation",
  explicit: "Express duty",
  guidance: "Guidance",
  decision: "Decision",
  control_activity: "Control activity",
};
const stops = {
  $rescope:
    "Stop here. Revisit the boundary or service model before proceeding.",
  $recategorize:
    "Stop here. Reassess the impact level before using the proposed baseline.",
};
function add(parent, tag, text, cls) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  parent.append(el);
  return el;
}
function button(parent, text, fn) {
  const b = add(parent, "button", text);
  b.type = "button";
  b.onclick = fn;
  return b;
}
function details(parent, label) {
  const box = add(parent, "details");
  add(box, "summary", label);
  return box;
}
function summaryText(n) {
  if (n.summary === n.title) return "";
  if (n.summary.startsWith(n.title + " "))
    return n.summary.slice(n.title.length + 1);
  if (n.summary.startsWith(n.title + ". "))
    return n.summary.slice(n.title.length + 2);
  return n.summary;
}
function describe(parent, node, tree, after = false) {
  const kind = after ? "Decision" : kinds[node.kind];
  add(parent, "small", [kind, node.when].filter(Boolean).join(" · "), "kind");
  const summary = summaryText(node);
  if (summary) add(parent, "p", summary);
  if (node.profiles)
    add(
      parent,
      "p",
      "Starting profiles · " +
        (node.profiles.join(", ") || "None") +
        ". Confirm applicability separately.",
    );
  if (node.control_id) {
    const links = add(parent, "div", null, "plan-links");
    for (const phase of ["select", "implement", "assess", "monitor"]) {
      add(
        links,
        "a",
        phase[0].toUpperCase() +
          phase.slice(1) +
          " (" +
          node.phase_counts[phase] +
          ")",
      ).href = "../rmf/" + phase + "/#" + node.control_id;
    }
  }
  if (node.id === "tailor.catalog")
    add(parent, "a", "Open the separate RMF plan →").href = "../rmf/";
  const source = tree.sources[node.origin.source];
  const meta = add(parent, "small");
  add(meta, "a", source.label + " ↗").href = source.url;
  meta.append(
    " · Complexity " +
      node.complexity +
      "/5 · Difficulty " +
      node.difficulty +
      "/5",
  );
}

function basis(parent, node, tree, step, version) {
  const box = details(parent, "Source and archive links");
  const { source, anchor, uri, locator, file, also = [] } = node.origin;
  const ref = tree.sources[source];
  add(box, "a", ref.label + " ↗").href = ref.url;
  add(
    box,
    "p",
    [ref.authority, locator || anchor, ref.status].filter(Boolean).join(" · "),
  );
  for (const name of [file, ...also].filter(Boolean))
    add(box, "a", name + " ↗").href = tree.inputs[name].url;
  add(
    box,
    "small",
    "Archive identifiers for this analysis and its parent activity",
  );
  for (const value of [
    "inforegs://actions/" + version + "/" + node.id,
    step.uri,
    uri,
  ].filter(Boolean))
    add(box, "code", value);
}

function controls(parent, tree, show) {
  const label = add(parent, "label", "Find a control or enhancement");
  const input = add(label, "input");
  input.type = "search";
  input.placeholder = "AC-2(1) or account management";
  const status = add(parent, "small");
  status.setAttribute("role", "status");
  const hits = add(parent, "div", null, "control-hits");
  const all = [...tree.byId.values()].filter(
    (n) => n.kind === "control_activity",
  );
  input.oninput = () => {
    const query = input.value.trim().toLowerCase();
    hits.replaceChildren();
    if (!query) {
      status.textContent = "";
      return;
    }
    const found = all.filter((n) => n.title.toLowerCase().includes(query));
    status.textContent =
      found.length +
      " matches" +
      (found.length > 12 ? " · First 12 shown. Narrow your search." : "");
    for (const n of found.slice(0, 12)) button(hits, n.title, () => show(n));
  };
}

// The large control library is requested only when a reader reaches the catalog.
export function subactivities(route) {
  const requests = new Map();
  function file(key) {
    if (!requests.has(key)) {
      const url = new URL(
        "./subactivities/" + route.actionVersion + "/" + key + ".json",
        import.meta.url,
      );
      requests.set(
        key,
        fetch(url)
          .then((r) => {
            if (!r.ok) throw Error("Unavailable data");
            return r.json();
          })
          .catch((error) => {
            requests.delete(key);
            throw error;
          }),
      );
    }
    return requests.get(key);
  }
  const cache = new Map();
  async function load(step, key) {
    if (cache.has(key)) return cache.get(key);
    const keys = new Set([step]);
    if (key.startsWith("catalog")) keys.add("catalog");
    keys.add(key);
    const chunks = await Promise.all([...keys].map(file));
    const tree = indexNodes(chunks.flatMap((chunk) => chunk.nodes));
    tree.sources = Object.assign({}, ...chunks.map((chunk) => chunk.sources));
    tree.inputs = Object.assign({}, ...chunks.map((chunk) => chunk.inputs));
    cache.set(key, tree);
    return tree;
  }
  function fill(target, step, key, draw) {
    const loading = add(target, "small", "Loading checks…");
    loading.setAttribute("role", "status");
    load(step, key).then(
      (tree) => {
        if (!loading.isConnected) return;
        loading.remove();
        draw(tree);
      },
      () => {
        if (!loading.isConnected) return;
        loading.textContent = "Checks could not load. ";
        button(loading, "Try again", () => {
          loading.remove();
          fill(target, step, key, draw);
        });
      },
    );
  }

  for (const group of document.querySelectorAll("[data-node]")) {
    const stepId = group.closest("article").id;
    const step = route.steps[stepId];
    const id = group.dataset.node;
    const target = group.querySelector(".subcontent");
    group.ontoggle = () => {
      if (!group.open || target.childElementCount) return;
      fill(target, stepId, detailPart(id), (tree) => {
        const root = tree.byId.get(id);
        function children(parent, node, tree) {
          const items = tree.children.get(node.id);
          if (!items) return;
          if (node.transitions.yes)
            add(parent, "strong", "If yes, review these checks");
          const list = add(parent, "ol");
          list.setAttribute("role", "list");
          for (const [i, child] of items.entries()) {
            const li = add(list, "li");
            const box = add(li, "details", null, "subnode");
            box.dataset.child = child.id;
            const header = add(box, "summary");
            add(header, "span", String(i + 1).padStart(2, "0"), "mono");
            const title = add(header, "span", child.title);
            if (child.when && child.when.startsWith("If "))
              add(title, "small", child.when);
            function show() {
              if (!box.open || box.childElementCount > 1) return;
              describe(box, child, tree);
              children(box, child, tree);
              basis(box, child, tree, step, route.actionVersion);
            }
            box.ontoggle = show;
          }
          if (node.decision_after_children)
            add(parent, "strong", node.decision_after_children);
        }
        if (id === "tailor.catalog")
          controls(target, tree, (node) => {
            const item = target.querySelector('[data-child="' + node.id + '"]');
            item.open = true;
            item.querySelector("summary").focus();
            item.scrollIntoView({ block: "start" });
          });
        children(target, root, tree);
        basis(target, root, tree, step, route.actionVersion);
      });
    };
  }

  return function reviewPanel(panel, state, key, change) {
    const stepId = state.current.id;
    const step = route.steps[stepId];
    const run = state.reviews?.[key];
    const pick = (parent, label, fn) => button(parent, label, () => change(fn));
    if (!run) {
      const line = add(panel, "div", null, "review-start");
      pick(line, "Review sub-activities →", () => {
        state.reviews ??= {};
        state.reviews[key] = startReview(step.sets[0]);
      });
      add(
        line,
        "small",
        "Optional · Follow the applicable checks before confirming this activity.",
      );
      return false;
    }
    const box = add(panel, "div", null, "review");
    box.setAttribute("aria-live", "polite");
    const previous = (parent) => {
      if (run.trail.length) pick(parent, "Back one check", () => back(run));
    };
    if (run.stop === "$return_step") {
      const result =
        run.trail.at(-1)[2] === "out_of_scope"
          ? "Assessment out of scope. Record the basis."
          : "End of this review path.";
      add(box, "strong", result);
      add(box, "p", "Confirm the main activity separately.");
      previous(box);
      return false;
    }
    if (stops[run.stop]) {
      add(box, "strong", stops[run.stop]);
      const target =
        run.stop === "$recategorize"
          ? "impact"
          : stepId === "scope"
            ? "scope"
            : "model";
      add(box, "a", route.steps[target].title + " →").href = "#" + target;
    } else {
      fill(box, stepId, detailPart(run.id), (tree) => {
        const n = tree.byId.get(run.id);
        const path = [n];
        while (tree.byId.has(path[0].parent))
          path.unshift(tree.byId.get(path[0].parent));
        const index = step.sets.indexOf(path[0].id);
        add(
          box,
          "small",
          "Group " +
            (index + 1) +
            " of " +
            step.sets.length +
            " · " +
            reviewedCount(run) +
            " reviewed",
          "mono",
        );
        for (const ancestor of path.slice(0, -1))
          add(box, "small", ancestor.title);
        add(box, "h5", run.after ? n.decision_after_children : n.title);
        describe(box, n, tree, run.after);
        if (run.hold)
          add(
            box,
            "p",
            choices[run.hold] +
              ". This check stays open. Resolve it before continuing.",
          ).setAttribute("role", "status");
        const row = add(box, "div", null, "choices");
        const answers = options(n, run.after);
        if (answers.length === 2) row.classList.add("work");
        for (const answer of answers) {
          const count = tree.children.get(n.id)?.length;
          const text =
            answer === "enter"
              ? count === 1
                ? "Review 1 item"
                : "Review " + count + " items"
              : choices[answer];
          pick(row, text, () => follow(tree, run, answer));
        }
        basis(box, n, tree, step, route.actionVersion);
      });
    }
    const nav = add(panel, "div", null, "review-nav");
    previous(nav);
    pick(nav, "Exit sub-activity review", () => {
      if (
        confirm(
          "Discard this sub-activity review and return to the main decision?",
        )
      )
        delete state.reviews[key];
    });
    return true;
  };
}
