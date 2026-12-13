import {
  addItem,
  advance,
  choose,
  groups,
  initial,
  interrupt,
  keyOf,
  open,
  outcomes,
} from "./journey.js";

import { subactivities } from "./subactivity-ui.js";

const $ = (selector) => document.querySelector(selector);
const route = JSON.parse($("#route-data").textContent);
const { steps } = route;
const reviewPanel = subactivities(route);
const storageKey = `inforegs:2:${route.version}:${route.actionVersion}:${route.id}`;
const articles = [...document.querySelectorAll(".activity")];
const resume = $("[data-resume]");
const start = $("[data-start]");
let state = initial();
let temporary = false;
try {
  const restored = JSON.parse(sessionStorage.getItem(storageKey));
  if (
    restored &&
    Array.isArray(restored.history) &&
    restored.records &&
    restored.batches &&
    (!restored.current || steps[restored.current.id])
  )
    state = restored;
} catch {
  temporary = true;
}

function save() {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    temporary = true;
  }
}

function element(tag, text, parent) {
  const el = document.createElement(tag);
  el.textContent = text;
  parent.append(el);
  return el;
}
function change(fn) {
  fn();
  save();
  render(true);
}
function button(text, parent, fn) {
  const b = element("button", text, parent);
  b.type = "button";
  b.onclick = () => change(fn);
  return b;
}
function position(id) {
  return String(steps[id].position).padStart(2, "0");
}
function go(id) {
  const article = document.getElementById(id);
  if (location.hash !== "#" + id) history.pushState(null, "", "#" + id);
  article.focus({ preventScroll: true });
  article.scrollIntoView();
  const panel = article.querySelector(".panel");
  if (panel.childElementCount) {
    panel.tabIndex = -1;
    panel.focus({ preventScroll: true });
    panel.scrollIntoView();
  }
}
function begin(id) {
  state.message = "";
  if (steps[id].inherited_from && state.records.sorn?.outcome !== "yes") {
    id = steps[id].inherited_from;
    state.message = "Resolve the system of records question first.";
  }
  open(state, id);
  save();
  render(true);
}
function restart() {
  if (confirm("Clear this route’s walkthrough in this tab?")) {
    state = initial();
    save();
    render(false);
    go("mission");
  }
}
function confirmText(id, answer) {
  if (id === "sponsorship" && answer === "no")
    return "Document the decision to decline sponsorship. Replace or rescope the offering and revisit its scope.";
  if (answer === "no")
    return id === "urgent"
      ? "No incident identified. Continue to evaluation."
      : "Record why this branch does not apply in your agency’s files.";
  if (id === "urgent")
    return "Escalate immediately. Resume only after containment, review and reassessment.";
  if (id === "release")
    return "Obtain a legal basis for each field and audience. A yes describes who could see the records and grants no permission to publish.";
  if (answer === "excluded")
    return "Document this offering’s exclusion and continue the applicable agency control reviews.";
  if (id === "authorize")
    return "Continue only for a signed authorization covering this system. For a denial, choose Blocked.";
  if (id === "sponsorship")
    return "Complete sponsorship and return to verify the resulting coverage.";
  if (id === "pia")
    return "Check agency threshold procedures first. Complete the required PIA and review, or document why it does not apply.";
  return "Confirm that you have completed the applicable work and recorded the basis outside this guide.";
}

function dependencies(panel, id, item) {
  const group = groups[id];
  const batch = state.batches[group];
  const list = element("div", "", panel);
  list.className = "choices";
  batch.forEach((pending, i) => {
    const label = group + " " + (i + 1) + (pending ? "" : " ✓");
    const select = button(label, list, () => {
      open(state, pending || (group === "Offering" ? "services" : id), i + 1);
      state.message = "";
    });
    select.disabled = item === i + 1;
  });
  button("+ Add " + group.toLowerCase(), list, () => {
    if (id === "reuse" || id === "sponsorship") addItem(state);
    else choose(state, steps, "repeat");
    state.message = "";
  });
  if (id === "reuse") {
    button("+ Review another in-scope offering", list, () =>
      choose(state, steps, "repeat"),
    );
  }
  element(
    "p",
    "Add each " +
      group.toLowerCase() +
      " before finishing these reviews. Use a separate number for each one.",
    panel,
  );
}

function walkthrough(region, id) {
  const item = state.current?.item;
  const step = steps[id];
  const record = state.current && state.records[keyOf(state.current)];
  region.setAttribute("role", "region");
  region.setAttribute("aria-label", "Walkthrough");
  const panel = element("div", "", region);
  element("h4", "Walkthrough · " + position(id), panel);
  if (state.message)
    element("p", state.message, panel).setAttribute("role", "status");
  if (state.current) {
    if (item) dependencies(panel, id, item);
    if (step.question && !step.inherited_from)
      element("strong", step.question, panel);
    else element("strong", step.title, panel);
    element("p", step.why, panel);
    const key = keyOf(state.current);
    // Conditional work follows a positive parent decision. For unconditional
    // work, offer the review before the reader declares the work complete.
    const conditional = step.question && !step.inherited_from;
    const applicable = conditional
      ? record?.pending && !["no", "excluded"].includes(record.answer)
      : !record?.pending;
    if (id === "pia" && !state.reviews?.[key] && !record?.pending)
      element(
        "p",
        "Check the agency’s threshold procedure first. Complete a Privacy Threshold Assessment if the agency requires one.",
        panel,
      );
    if (
      conditional &&
      applicable &&
      state.reviews?.[key] &&
      !state.reviews[key].stop
    )
      element("p", "Answer · " + outcomes[record.answer], panel);
    if (applicable && step.plan) {
      element("a", "Standalone RMF plan · " + step.plan + " →", panel).href =
        "../rmf/" + step.plan + "/";
    }
    const reviewing = applicable && reviewPanel(panel, state, key, change);
    if (reviewing) {
      if (state.reviews[key].stop && step.transitions.blocked)
        button("Return as blocked", panel, () =>
          choose(state, steps, "blocked"),
        );
    } else if (record?.pending) {
      element(
        "p",
        outcomes[record.answer] + " — " + confirmText(id, record.answer),
        panel,
      );

      const check = element("label", "", panel);
      const box = document.createElement("input");
      box.type = "checkbox";
      check.append(
        box,
        record.answer === "no" && id !== "urgent"
          ? "Rationale recorded outside this guide"
          : id === "urgent" && record.answer === "yes"
            ? "Containment and review complete"
            : "Applicable work and evidence checked",
      );
      const row = element("div", "", panel);
      row.className = "choices";
      const next = button("Confirm and continue", row, () =>
        advance(state, steps),
      );
      next.disabled = true;
      box.onchange = () => {
        next.disabled = !box.checked;
      };
      button("Change answer", row, () => {
        delete state.records[key];
        delete state.reviews?.[key];
      });
    } else {
      if (record?.review)
        element(
          "p",
          "Recheck this decision because earlier work changed.",
          panel,
        );
      const row = element("div", "", panel);
      row.className = "choices";
      for (const key of Object.keys(outcomes).filter(
        (key) => key in step.transitions,
      )) {
        if (key !== "repeat")
          button(outcomes[key], row, () => choose(state, steps, key));
      }
    }
    if (id === "model" && route.id === "host") {
      element("a", "Consider cloud services →", panel).href =
        "../cloud/#services";
    }
  }
  const context = element("div", "", region);
  if (state.current) {
    const info = element("dl", "", context);
    for (const [label, value] of [
      ["When", step.timing],
      ["Repeat for", step.repeat],
      ["Owner", step.owner],
      ["Evidence", step.evidence],
    ]) {
      if (!value) continue;
      const row = element("div", "", info);
      element("dt", label, row);
      element("dd", value, row);
    }
  }
  const history = element("details", "", context);
  element(
    "summary",
    "Walkthrough history (" + state.history.length + ")",
    history,
  );
  for (const past of state.history.slice().reverse()) {
    const label =
      position(past.id) +
      " · " +
      steps[past.id].title +
      (past.item ? " · " + groups[past.id] + " " + past.item : "") +
      " — " +
      outcomes[past.answer] +
      (past.reviewed ? " · " + past.reviewed + " sub-activities reviewed" : "");
    element("a", label, history).href = "#" + past.id;
  }
  element(
    "small",
    temporary
      ? "Temporary session only. Storage is unavailable."
      : "Choices stay in this tab. Keep evidence and personal information in agency systems.",
    context,
  );
  element("button", "Reset walkthrough", context).onclick = restart;
}

function render(jump) {
  const current = state.current?.id || (state.message ? "close" : null);
  start.textContent = current ? "Resume walkthrough →" : "Start walkthrough →";
  resume.textContent = current ? "Guide · " + position(current) : "Guide";
  start.hidden = resume.hidden = false;
  for (const a of articles) {
    const id = a.id;
    const tool = a.querySelector("[data-guide]");
    const panel = a.querySelector(".panel");
    const record = state.records[id];
    const reviewing =
      record?.confirmed &&
      !groups[id] &&
      !state.interrupted &&
      state.current &&
      !state.current.item &&
      steps[id].position < steps[current].position;
    tool.hidden = !!current && (id === current || !reviewing);
    tool.textContent = reviewing
      ? "Revisit decision"
      : "Walk through this activity";
    tool.onclick = () => begin(id);
    const status = a.querySelector(".status");
    status.textContent =
      state.current?.id === id &&
      state.reviews?.[keyOf(state.current)] &&
      !state.reviews[keyOf(state.current)].stop
        ? "Review in progress"
        : record?.review
          ? "Review again"
          : record?.pending
            ? "Evidence pending"
            : record?.answer === "unknown"
              ? "Open"
              : outcomes[record?.outcome] || "";
    panel.replaceChildren();
    panel.removeAttribute("role");
    panel.removeAttribute("tabindex");
    if (current === id) walkthrough(panel, id);
  }
  if (jump && current) go(current);
}

start.onclick = resume.onclick = () => {
  if (state.current || state.message) render(true);
  else begin("mission");
};
$("[data-incident]").onclick = (event) => {
  if (state.current) {
    event.preventDefault();
    if (state.interrupted && state.current.id !== "urgent")
      open(state, "urgent");
    else interrupt(state);
    save();
    render(true);
  }
};

for (const a of articles) {
  const copy = a.querySelector("[data-copy]");
  copy.hidden = false;
  copy.onclick = async () => {
    const uri = steps[a.id].uri;
    try {
      await navigator.clipboard.writeText(uri);
      copy.textContent = "Citation copied";
      setTimeout(() => {
        copy.textContent = "Copy archive citation";
      }, 2000);
    } catch {
      const field = element("input", "", copy.parentElement);
      field.readOnly = true;
      field.setAttribute("aria-label", "Archive citation");
      field.value = uri;
      field.select();
      field.onblur = () => field.remove();
    }
  };
}

const phases = $("#phases");
document.addEventListener("click", (event) => {
  if (!phases.querySelector("summary").contains(event.target))
    phases.open = false;
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && phases.open) {
    phases.open = false;
    phases.querySelector("summary").focus();
  }
});
phases.addEventListener("focusout", (event) => {
  if (!phases.contains(event.relatedTarget)) phases.open = false;
});
const chapters = [...document.querySelectorAll(".phase")];
function updatePhase() {
  const chapter = chapters.findLast(
    (el) => el.getBoundingClientRect().top <= 110,
  );
  $("#where").textContent = chapter?.querySelector("h2").textContent || "";
}
window.addEventListener("scroll", updatePhase, { passive: true });
window.addEventListener("pageshow", updatePhase);
render(false);
updatePhase();
