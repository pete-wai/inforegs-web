import { models, phases, notes, labels, gsa } from "./editorial.mjs";
import { scopeDiagram, scopeSummary, scopeFor } from "./scope.mjs";
import { illustration } from "./illustration.mjs";
import { outcomes } from "../web/journey.js";

const base = "https://pwai.dev/inforegs-web/";
const arrow = '<span aria-hidden="true">→</span>';
export const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );
const number = (n) => String(n).padStart(2, "0");
const entries = (items, fn) =>
  Object.entries(items)
    .map(([id, item], i) => fn(id, item, i))
    .join("");
const date = (iso) =>
  new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  });
const mark =
  '<svg viewBox="0 0 36 36" aria-hidden="true"><path d="m3 11 15-7 15 7-15 7zM3 17l15 7 15-7M3 23l15 7 15-7"/></svg>';
const symbols = {
  agency: "M2 9 16 2l14 7v2H2zM6 14v10m7-10v10m6-10v10m7-10v10M4 26h24M2 30h28",
  host: "M3 3h26v10H3zM3 19h26v10H3zM7 8h1m-1 16h1M19 8h6m-6 16h6",
  cloud:
    "M8 24a6.6 6.6 0 0 1-1-13 9 9 0 0 1 17 1 6 6 0 0 1 0 12H8ZM16 18v12m-4 0h8",
};
const icon = (id) =>
  `<svg aria-hidden="true" class="icon" viewBox="0 0 32 32"><path d="${symbols[id]}"/></svg>`;
const scope = `Each route assumes a new public website that stores personally identifiable information (PII) for a US federal civilian agency. The system is unclassified, general purpose and outside the national security system definition.`;
const caveat =
  "Verify the proposed Moderate impact. Keep identifiable records restricted until a release decision supports disclosure.";

export function page(catalog, id, title, description, body, footer) {
  const root = id ? "../".repeat(id.split("/").length) : "./";
  const rmf = id.split("/")[0] === "rmf";
  const nav = entries(
    models,
    (key, m) =>
      `<a href="${root}${key}/"${key === id ? ' aria-current="page"' : ""}>${m.short}</a>`,
  );
  const brand = `<a class="brand" href="${root}">${mark}InfoRegs</a>`;
  return `<!doctype html>
<html lang="en" data-type="software" data-radius="sharp" data-motion>
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="page-type" content="software"><meta name="site-kind" content="software">
<meta name="theme-color" content="#102d22"><title>${title} · InfoRegs</title>
<meta name="description" content="${description}"><meta property="og:title" content="${title} · InfoRegs">
<meta property="og:description" content="${description}"><meta property="og:type" content="website">
<meta property="og:image" content="${base}share.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${base}${id ? id + "/" : ""}"><link rel="icon" href="${root}icon.svg">
<link rel="preload" href="${root}fonts/geist.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}style.css"><link rel="stylesheet" href="${root}kit/motion/motion.css">
<script>document.documentElement.classList.add("m-enter");setTimeout(()=>document.documentElement.classList.add("m-enter-done"),700)</script>
<script type="module" src="${root}kit/motion/motion.js"></script>
${rmf ? `<script type="module" src="${root}rmf.js"></script>` : id ? '<script type="module" src="../guide.js"></script>' : ""}
</head><body>
<header class="nav dark" id="top"><div class="wrap bar"><a class="skip" href="#main">Skip to content</a>
${brand}<nav aria-label="Routes"><a href="${root}"${!id ? ' aria-current="page"' : ""}>All routes</a>${nav}<a href="${root}rmf/"${rmf ? ' aria-current="page"' : ""}>RMF</a></nav>
<a class="edition" href="#coverage"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 4h14v13H3zM3 8h14M6 2v4m8-4v4"/></svg>Reviewed ${date(catalog.reviewed)}</a></div></header>
<main id="main" tabindex="-1">${body}</main>
<footer class="closing dark" id="coverage"><div class="wrap">
${
  footer ??
  `<div class="split"><div><h2>Scope and sources</h2><p>${scope} ${caveat}</p></div>
<div><p>Reviewed ${date(catalog.reviewed)}. ${escape(catalog.limits)}</p>
<p>The guide suggests owners, evidence and review order. Check agency procedures and delegated authority. Cited passages illustrate specific provisions. This guide cannot authorize a system, permit disclosure or certify compliance.</p>
<details><summary>Archive edition</summary><code>${catalog.version}</code></details></div></div>`
}
<div class="bar">${brand}<a href="#top">Back to top ↑</a></div></div></footer>
</body></html>`;
}

function home(catalog, scopes) {
  return page(
    catalog,
    "",
    "Federal system requirements",
    "Choose how your agency will build and operate a public web service. Follow its requirements from planning through retirement.",
    `
  <section class="hero dark" data-enter><div class="wrap split">
    <div><p class="eyebrow">Federal system owner’s guide</p>
    <h1>Federal system <br>requirements</h1>
    <p class="hero__lead">Follow the decisions, approvals and evidence your agency needs to take a public web service from planning through retirement.</p>
    </div>${illustration()}
  </div></section>
  <section id="routes"><div class="wrap choose">
    <h2>Choose your operating model</h2>
    <div class="cards">${entries(models, (id, m, i) => {
      const data = catalog.routes.find((r) => r.route_id === id);
      return `<a class="card" href="${id}/"><div class="card-top">${icon(id)}<span class="mono">Route ${number(i + 1)}</span></div>
      <h3>${m.name}</h3><p>${m.intro}</p>
      <div class="card-base"><span>${data.step_count} main activities <b>·</b> ${data.sources} sources<br>${scopes[id].total.toLocaleString("en-US")} including substeps</span>${arrow}</div></a>`;
    })}</div>
  </div></section>
  <section class="rmf-invite"><div class="wrap"><div><p class="eyebrow">Standalone system</p><h2>Risk Management Framework</h2><p>Follow one system through seven RMF phases. Compare security baselines, add Privacy and trace a control from selection through monitoring.</p></div><a href="rmf/" class="btn">Explore the RMF plan ${arrow}</a></div></section>
  <section><div class="wrap split explain"><div><h2>One service, three routes</h2>
    <p>Imagine a civilian agency launching a website that stores personal information. A public page might show statistics while signed-in users see their own records. Who runs the system changes how the agency protects those records.</p>
    <a href="agency/#release">See the public disclosure decision ${arrow}</a></div>
    <div><h3>Reading the guide</h3>
    <p>Expand an activity to see its sub-activities in order. In the walkthrough, review each check or go straight to the main decision. The six phases cover planning, information use, delivery, controls, approval and ongoing operations. Each activity shows when to act, who to involve and which sources to check.</p>
    <a href="#coverage">Check the assumptions and review date ↓</a></div></div></section>`,
  );
}

function overview(id, map, scope) {
  const m = models[id];
  return `<section class="hero dark route-hero" data-enter><div class="wrap scope-layout">
    <div><p class="eyebrow">Route ${number(Object.keys(models).indexOf(id) + 1)} · Federal system requirements</p>
      <h1>${m.name}</h1><p class="hero__lead">${m.intro}</p>
      ${scopeSummary(scope)}
      <div class="buttons"><a class="btn primary" href="#activities">Browse activities ↓</a><button class="btn" data-start hidden>Start walkthrough ${arrow}</button></div>
    </div>
    ${scopeDiagram(id, scope)}
  </div></section>
  <div class="wrap split context"><div><h2>How this route works</h2><p>${m.journey}</p>
    <p class="fine">This unclassified civilian system stores personally identifiable information (PII). ${caveat} <a href="#coverage">Full scope</a></p></div>
    <div><h3>Key decisions</h3>${m.highlights
      .toSorted((a, b) => map.steps[a].position - map.steps[b].position)
      .map((key) => stepLink(map.steps[key]))
      .join("")}</div></div>`;
}

function stepLink(s, groups = 0) {
  const title =
    s.id === "pia"
      ? "Check the privacy threshold, then complete any required PIA"
      : s.title;
  return `<a class="index-link" href="#${s.id}"><span class="mono">${number(s.position)}</span><span>${escape(title)}</span>${groups ? `<small>${labels[notes[s.id].kind]} <span class="group-count">· ${groupCount(groups)}</span></small>` : arrow}</a>`;
}
function groupCount(n) {
  return n + (n === 1 ? " group" : " groups");
}
function index(map, actions) {
  return `<section class="atlas" id="activities"><div class="wrap">
    <h2>Activities in order</h2><p>The numbers show a practical review order. Open an activity to see its groups of sub-activities. Each group can include checks and alternative paths. Follow only the branches that apply.</p>
    <ul class="legend">${entries(labels, (k, t) => `<li><i class="${k}"></i>${t}</li>`)}</ul>
    ${map.outline.stages
      .map(
        (
          stage,
          i,
        ) => `<div class="group" id="list-${i + 1}"><a href="#phase-${i + 1}"><h3><small class="mono">Phase ${number(i + 1)}</small>${stage.name} ↓</h3></a>
      <ol start="${map.steps[stage.steps[0]].position}">${stage.steps.map((id) => `<li class="${notes[id].kind}">${stepLink(map.steps[id], actions.steps[id].sets.length)}</li>`).join("")}</ol></div>`,
      )
      .join("")}
  </div></section>`;
}

function toolbar(map) {
  return `<nav class="toolbar dark" aria-label="Activity navigation"><div class="wrap">
  <a href="#activities">Activities ↑</a>
  <details id="phases"><summary>Phases</summary><div>${map.outline.stages.map((s, i) => `<a href="#phase-${i + 1}">${number(i + 1)}　${s.name}</a>`).join("")}</div></details>
  <span id="where"></span>
  <a href="#urgent" data-incident>Incident</a>
  <button data-resume hidden>Guide</button>
  </div></nav>`;
}

// Only present a highlight when both the edition and the exact Unicode span match.
export function excerpt(c, passage) {
  if (passage?.document_id !== c.document_id) return "";
  const chars = Array.from(passage.text);
  const first = c.start - passage.start,
    last = c.end - passage.start;
  if (first < 0 || chars.slice(first, last).join("") !== c.match) return "";
  const clean = (value) =>
    escape(
      value
        .replace(/<a [^>]*><\/a>|\[\d+\]\([^)]*\)|[*#_`]+|\u2060/g, "")
        .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
        .replace(/\s+/g, " "),
    );
  const before = clean(chars.slice(0, first).join(""))
    .split("Prior ProvisionsAmendments")
    .at(-1)
    .split(" ")
    .slice(-11)
    .join(" ");
  const after = clean(chars.slice(last).join(""))
    .split(" 20x Federal Agencies")[0]
    .split(" ")
    .slice(0, 18)
    .join(" ");
  return `<blockquote>…${before}<mark>${clean(c.match)}</mark>${after}…</blockquote>`;
}
function sources(maps, r, s, passages) {
  const map = maps[r];
  const basis = notes[s.id].basis;
  const list = [basis, ...s.refs.filter((x) => x !== basis)];
  return `<details class="sources"><summary>View ${list.length} sources and cited passages</summary>
    ${list
      .map((key) => {
        const ref = map.sources[key];
        const cites = s.citations.filter((c) => c.source === key);
        return `<div class="source" data-source="${key}"><small>${escape(ref.authority)} · ${escape(ref.date_kind)} ${escape(ref.date)}</small>
        <a href="${escape(ref.url)}">${escape(ref.label)} ↗</a>
        <p>${escape(ref.title)}</p>${ref.status ? `<p>${escape(ref.status)}</p>` : ""}
        ${cites
          .map(
            (
              c,
            ) => `<small>${escape(c.anchor)} · ${c.review_status === "draft" ? "Draft transcription · check original" : "Independently reviewed"}</small>
          ${excerpt(c, passages[c.passage_id]) || "<p>Check the passage against the original edition.</p>"}`,
          )
          .join("")}
        <details><summary>Activities using this edition</summary>${entries(
          models,
          (id, model) => {
            const edition = maps[id].sources[key];
            if (edition?.document_id !== ref.document_id) return "";
            return `<div class="backlinks">${model.short} ${edition.steps
              .map((k) => {
                const step = maps[id].steps[k];
                const label = escape(
                  model.short +
                    " " +
                    number(step.position) +
                    " · " +
                    step.title,
                );
                return `<a href="${id === r ? "" : "../" + id + "/"}#${k}" aria-label="${label}" title="${label}">${number(step.position)}</a>`;
              })
              .join(" ")}</div>`;
          },
        )}</details>
      </div>`;
      })
      .join("")}</details>`;
}

const privacy = `<ol class="privacy">
  <li><strong>Check the agency’s privacy threshold procedure.</strong> Complete a Privacy Threshold Assessment (PTA) if agency policy calls for one. Document the fields, purpose and findings. <a href="${gsa}">GSA’s policy ↗</a> is one agency example.</li>
  <li><strong>Determine whether a Privacy Impact Assessment (PIA) applies.</strong> Test covered IT and new collections under §208 separately. Record any exclusion.</li>
  <li><strong>Complete the required PIA.</strong> Obtain CIO or equivalent review and make the assessment public where practicable, protecting sensitive details.</li>
</ol>`;

function next(map, s) {
  return `<div class="next"><h4>Where to go next</h4>${Object.keys(outcomes)
    .filter((key) => key in s.transitions)
    .map((key) => {
      const id = s.transitions[key],
        dest = map.steps[id];
      let instruction = outcomes[key];
      if (s.id === "release" && key === "yes")
        instruction = "Yes · resolve field review";
      if (s.id === "urgent" && key === "yes")
        instruction = "Yes · after containment";
      if (key === "no")
        instruction = s.id === "urgent" ? "No incident" : "No · record why";
      if (key === "yes" && instruction === "Yes")
        instruction = "Yes · complete work";
      return `<div><strong>${instruction}</strong>${dest ? `<a href="#${id}">${number(dest.position)} · ${escape(dest.title)}</a>` : escape(map.outline.conventions[id])}</div>`;
    })
    .join("")}</div>`;
}

function subactivities(s, data) {
  const groups = data.children.get(s.id);
  return `<details class="subactivities">
    <summary>Sub-activities <small>${groupCount(groups.length)}</small></summary>
    <p>Review the groups in order where applicable. Complexity and difficulty are planning estimates from 1 to 5.</p>
    <ol role="list">${groups
      .map((node, i) => {
        const ref = data.sources[node.origin.source];
        return `<li><details class="subnode" data-node="${node.id}">
        <summary><span class="mono">${number(i + 1)}</span><span>${escape(node.title)}</span></summary>
        <p>${escape(node.summary)}</p>
        <small><a href="${escape(ref.url)}">${escape(ref.label)} ↗</a> · Complexity ${node.complexity}/5 · Difficulty ${node.difficulty}/5</small>
        <div class="subcontent"></div>
      </details></li>`;
      })
      .join("")}</ol>
    <noscript>Enable JavaScript for individual checks and branching reviews.</noscript>
  </details>`;
}

const planLinks = {
  govern: "prepare",
  impact: "categorize",
  minimum: "select",
  tailor: "select",
  build: "implement",
  assessment: "assess",
  authorize: "authorize",
  monitor: "monitor",
};
function activity(maps, r, s, passages, actions) {
  const map = maps[r],
    n = notes[s.id],
    ref = map.sources[n.basis];
  const compare = entries(models, (id, m) => {
    if (r === id) return "";
    return maps[id].steps[s.id]
      ? `<a href="../${id}/#${s.id}">${m.short} ↗</a>`
      : `<span>${m.short} · no equivalent</span>`;
  });
  return `<article class="activity ${n.kind}" tabindex="-1" id="${s.id}">
    <div class="line"><a class="mono" href="#${s.id}">Activity ${number(s.position)}</a><span class="tag"><i></i>${labels[n.kind]}</span><span class="status"></span></div>
    <div class="split">
      <div><h3>${escape(s.title)}</h3>
      ${s.inherited_from ? `<p>Applies after a yes at <a href="#sorn">the system of records decision</a>.</p>` : s.question ? `<p class="question">${escape(s.question)}</p>` : ""}
      <p>${escape(n.why)}</p>
      ${s.id === "pia" ? privacy : ""}
      ${s.id === "facility" || (s.id === "model" && r === "agency") ? '<p><a href="../cloud/#services">Review an external service under the cloud route →</a></p>' : ""}
      ${planLinks[s.id] ? `<p class="plan-ref"><a href="../rmf/${planLinks[s.id]}/">RMF · ${planLinks[s.id][0].toUpperCase() + planLinks[s.id].slice(1)} ${arrow}</a> <small>Standalone example${s.id === "tailor" ? " · Each control appears once here. Review its settings, implementation and tests in the separate plan." : ""}</small></p>` : ""}
      ${subactivities(s, actions)}
      <details><summary>Implementation details</summary><p>${escape(s.action)}</p></details>
      <div class="step-tools"><button data-guide hidden>Walk through this activity</button><button data-copy hidden>Copy archive citation</button></div>
      </div>
      <div class="support"><dl>
        <div><dt>When</dt><dd>${escape(n.when || s.timing)}</dd></div>
        ${s.repeat ? `<div><dt>Repeat for</dt><dd>${escape(s.repeat)}</dd></div>` : ""}
        <div><dt>Owner</dt><dd>${escape(s.owner)}</dd></div>
        <div><dt>Evidence</dt><dd>${escape(s.evidence)}</dd></div>
        <div><dt>Authority</dt><dd><a href="${escape(ref.url)}">${escape(ref.label)} ↗</a> · ${escape(ref.authority)}</dd></div></dl>
        ${sources(maps, r, s, passages)}
        ${next(map, s)}
      </div>
    </div>
    <div class="panel"></div>
    <div class="compare">Compare ${compare}</div>
  </article>`;
}

function route(bundle, id, passages, actions, scope) {
  const map = bundle.maps[id],
    m = models[id];
  const steps = Object.fromEntries(
    Object.entries(map.steps).map(([key, s]) => [
      key,
      {
        title: s.title,
        sets: actions.steps[key].sets,
        plan: planLinks[key],
        owner: s.owner,
        timing: notes[key].when || s.timing,
        position: s.position,
        transitions: s.transitions,
        inherited_from: s.inherited_from,
        repeat: s.repeat,
        uri: s.uri,
        question: s.question,
        evidence: s.evidence,
      },
    ]),
  );
  const payload = JSON.stringify({
    version: bundle.catalog.version,
    actionVersion: actions.version,
    id,
    steps,
  }).replaceAll("<", "\\u003c");
  return page(
    bundle.catalog,
    id,
    m.name,
    m.intro,
    `
    ${overview(id, map, scope)}
    ${toolbar(map)}
    ${index(map, actions)}
    <div class="register wrap">
      ${map.outline.stages
        .map(
          (stage, i) => `<section id="phase-${i + 1}" class="phase">
        <div class="split chapter"><div><span class="mono">Phase ${number(i + 1)}</span><h2>${stage.name}</h2><p>${phases[i][1]}</p></div>
        <div><p>${stage.application}</p><p>${phases[i][2]}</p></div></div>
        ${stage.steps.map((k) => activity(bundle.maps, id, map.steps[k], passages, actions)).join("")}
      </section>`,
        )
        .join("")}
    </div>
    <script id="route-data" type="application/json">${payload}</script>`,
  );
}

export function render(bundle, passages, actions) {
  const scopes = Object.fromEntries(
    Object.entries(bundle.maps).map(([key, map]) => [
      key,
      scopeFor(map, actions),
    ]),
  );
  const pages = { "": home(bundle.catalog, scopes) };
  for (const id of Object.keys(models))
    pages[id + "/"] = route(bundle, id, passages, actions, scopes[id]);
  return pages;
}
