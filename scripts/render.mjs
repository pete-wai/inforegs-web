import {
  models,
  phases,
  notes,
  labels,
  gsa,
  titles,
  routeExamples,
  groupTitles,
} from "./editorial.mjs";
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
const scope = `These routes cover a US civilian agency’s unclassified public website that stores personal information. They exclude national security systems. The permit form is an illustration. A specific program may have more rules.`;
const caveat =
  "The example assumes a failure could cause serious harm (Moderate impact). Verify that rating for a real system.";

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
<div><p>The guide reflects the sources reviewed on ${date(catalog.reviewed)}. Check for later changes before relying on it.</p>
<p>The guide suggests owners, evidence and review order. Check agency procedures and delegated authority. Cited passages illustrate specific provisions. This guide cannot authorize a system, permit disclosure or certify compliance.</p>
<details><summary>Review limits and archive edition</summary><p>${escape(catalog.limits)}</p><code>${catalog.version}</code></details></div></div>`
}
<div class="bar">${brand}<a href="#top">Back to top ↑</a></div></div></footer>
</body></html>`;
}

function home(catalog, scopes, maps) {
  const cases = [
    [
      "pia",
      "gov",
      "Does the form need a privacy assessment?",
      "The privacy office checks whether the technology or the proposed collection requires a Privacy Impact Assessment. If it does, the agency has to review the risks before the covered work begins.",
      "Check privacy risks",
    ],
    [
      "pra",
      "5:1320",
      "Can the agency start collecting answers?",
      "The Paperwork Reduction Act raises a separate question. If the collection needs clearance, the agency needs to plan for public comment and approval before it asks people to respond.",
      "Check collection rules",
    ],
    [
      "release",
      "5-552a",
      "Which information can go on the map?",
      "The release official and agency lawyers check each field. They might approve a map showing permit counts by county after checking whether anyone could be identified, while keeping home addresses private.",
      "Review disclosure",
    ],
    [
      "assessment",
      "assess",
      "Does the site keep that promise?",
      "A tester searches the public site and downloads a spreadsheet. The page hides addresses but the spreadsheet includes them. The team holds the download, fixes the problem and tests it again.",
      "Test the safeguards",
    ],
    [
      "authorize",
      "a130",
      "Who decides whether to launch?",
      "The authorizing official decides whether to accept the remaining risks of operating the system. Then the release team compares the actual site, including its downloads, with what officials approved.",
      "Decide whether to accept risk",
    ],
  ];
  const shared = Object.keys(maps.agency.steps).filter((key) =>
    Object.values(maps).every((m) => m.steps[key]),
  ).length;
  return page(
    catalog,
    "",
    "Why federal websites take so much work",
    "Choose how your agency will build and operate a public web service. Follow its requirements from planning through retirement.",
    `
  <section class="hero dark" data-enter><div class="wrap split">
    <div><p class="eyebrow">Federal information systems</p>
    <h1 class="home-heading">Why is it so hard to launch a federal website?</h1>
    <p class="hero__lead">Imagine a federal agency moving a permit application online. It needs your home address to mail the permit. Can it also put your address on a public map?</p>
    <div class="buttons"><a class="btn primary" href="#example">Follow one address ↓</a><a class="btn" href="#routes">Compare the routes</a></div>
    </div>${illustration()}
  </div></section>
  <section class="wrap example" id="example">
    <div><p class="mono">The permit application</p><h2>One address, five decisions</h2>
    <p>Needing your address for the mail doesn’t give the agency permission to publish it. Each use needs its own justification. A problem in a single download could delay the launch.</p>
    <p>These are five stops along the agency route. Some reviews can run at the same time.</p></div>
    <ol role="list">${cases
      .map(([id, key, title, why, label], i) => {
        const step = maps.agency.steps[id],
          source = maps.agency.sources[key];
        if (!step.refs.includes(key))
          throw Error("Unrelated example source: " + key);
        return `<li><span class="mono">${number(i + 1)}</span><div><h3>${title}</h3><p>${why}</p>
      <div class="case-links"><a href="agency/#${id}">${label} ${arrow}</a>${id === "authorize" ? `<a href="agency/#launch">Check the release ${arrow}</a>` : ""}</div>
      <a class="case-source" href="${escape(source.url)}">${source.authority} · ${escape(source.label)} ↗</a></div></li>`;
      })
      .join("")}</ol>
  </section>
  <section id="routes"><div class="wrap choose">
    <h2>Same form, three ways to run it</h2>
    <p>All three routes share ${shared} main activities, including the privacy review and the decision to launch. Who runs the service changes what else the agency has to check.</p>
    <div class="cards">${entries(models, (id, m, i) => {
      const data = catalog.routes.find((r) => r.route_id === id);
      return `<a class="card" href="${id}/"><div class="card-top">${icon(id)}<span class="mono">Route ${number(i + 1)}</span></div>
      <h3>${m.name}</h3><p>${m.intro}</p>
      <div class="card-base"><span><strong>${data.step_count} main activities</strong> · ${data.sources} sources<br>${scopes[id].total.toLocaleString("en-US")} entries with substeps</span>${arrow}</div></a>`;
    })}</div>
  </div></section>
  <section class="rmf-invite"><div class="wrap"><div><p class="eyebrow">A closer look at security and privacy</p><h2>How much work is one safeguard?</h2><p>The six phases in each route cover the whole life of a website. The Risk Management Framework (RMF) has its own seven phases for managing risk. Try a simpler system, one computer with no outside services, and see how many decisions go into managing user accounts alone.</p></div><a href="rmf/" class="btn">Explore the RMF guide ${arrow}</a></div></section>`,
  );
}

const sourceTypes = {
  law: [
    "Laws",
    "Congress gives agencies powers and duties. One law can affect several decisions.",
  ],
  regulation: [
    "Regulations",
    "These rules spell out how agencies carry out legal requirements.",
  ],
  policy: [
    "Policies",
    "Government and agency instructions can set responsibilities, reviews and deadlines.",
  ],
  standard: [
    "Standards",
    "These describe requirements such as how to rate the impact of a system failure.",
  ],
  guidance: [
    "Guidance",
    "These publications explain ways to carry out the work. Check whether a policy or contract requires a particular approach.",
  ],
  "program rules and guidance": [
    "Program rules and guidance",
    "Check which program requirements apply to the cloud service being used.",
  ],
  "oversight report": [
    "Oversight reports",
    "These show what reviewers looked for in practice.",
  ],
};
function sourceGuide(map) {
  const all = Object.values(map.sources),
    groups = Object.groupBy(all, (s) => s.authority);
  return `<section class="wrap legal-guide" id="rules">
 <div><h2>Where the rules come from</h2>
 <p>This route draws on ${all.length} sources. One decision can involve a law, a regulation and several policies. The same source can come up again when the system changes.</p>
 <p>Open a category to see the documents and the activities they affect. Each count represents documents or legal sections. The number of duties depends on the system.</p></div>
 <div>${entries(sourceTypes, (key, [label, description]) => {
   const rows = groups[key];
   if (!rows) return "";
   return `<details><summary>${label}<span>${rows.length}</span></summary><p>${description}</p>
 <ul role="list">${rows
   .map(
     (s) => `<li><a href="${escape(s.url)}">${escape(s.label)} ↗</a>
 <p>${escape(s.title)}</p><details><summary>Related activities (${s.steps.length})</summary>${s.steps.map((k) => stepLink(map.steps[k])).join("")}</details></li>`,
   )
   .join("")}</ul></details>`;
 })}</div></section>`;
}
function overview(id, map, scope) {
  const m = models[id];
  return `<section class="hero dark route-hero" data-enter><div class="wrap scope-layout">
    <div><p class="eyebrow">Route ${number(Object.keys(models).indexOf(id) + 1)} · Federal system requirements</p>
      <h1>${m.name}</h1><p class="hero__lead">${m.intro}</p>
      ${scopeSummary(scope, Object.keys(map.sources).length)}
      <div class="buttons"><a class="btn primary" href="#activities">Browse activities ↓</a><button class="btn" data-start hidden>Start walkthrough ${arrow}</button></div>
    </div>
    ${scopeDiagram(id, scope)}
  </div></section>
  <div class="wrap split context"><div><h2>How this route works</h2><p>${m.journey}</p>
    <p class="fine">Our example is a public permit website that stores personal information. ${caveat} <a href="#coverage">Scope and limits</a></p></div>
    <div><h3>Decisions to explore</h3>${m.highlights
      .toSorted((a, b) => map.steps[a].position - map.steps[b].position)
      .map((key) => stepLink(map.steps[key]))
      .join("")}</div></div>`;
}

function stepLink(s, groups = 0) {
  const title = titles[s.id];
  return `<a class="index-link" href="#${s.id}"><span class="mono">${number(s.position)}</span><span>${escape(title)}</span>${groups ? `<small>${labels[notes[s.id].kind]} <span class="group-count">· ${groupCount(groups)}</span></small>` : arrow}</a>`;
}
function groupCount(n) {
  return n + (n === 1 ? " group" : " groups");
}
function index(map, actions) {
  return `<section class="atlas" id="activities"><div class="wrap">
    <h2>Activities in order</h2><p>Choose a question to see who decides, when to act and what evidence to keep. The numbers suggest a review order. Some work can overlap, and some steps apply only if you answer yes to an earlier question.</p>
    <ul class="legend">${entries(labels, (k, t) => `<li><i class="${k}"></i>${t}</li>`)}</ul>
    ${map.outline.stages
      .map(
        (
          stage,
          i,
        ) => `<div class="group" id="list-${i + 1}"><a href="#phase-${i + 1}"><h3><small class="mono">Phase ${number(i + 1)}</small>${stage.name} ↓</h3><p>${stage.steps.length} main activities</p></a>
      <ol start="${map.steps[stage.steps[0]].position}">${stage.steps.map((id) => `<li class="${notes[id].kind}">${stepLink(map.steps[id], actions.steps[id].sets.length)}</li>`).join("")}</ol></div>`,
      )
      .join("")}
  </div></section>`;
}

function toolbar(map) {
  return `<nav class="toolbar dark" aria-label="Activity navigation"><div class="wrap">
  <a href="#activities">All activities</a>
  <details id="phases"><summary>Phases</summary><div>${map.outline.stages.map((s, i) => `<a href="#phase-${i + 1}">${number(i + 1)}　${s.name}</a>`).join("")}</div></details>
  <span id="where"></span>
  <a href="#urgent" data-incident>Incident</a>
  <button data-resume hidden>Walkthrough</button>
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
  <li><strong>Check the agency’s privacy threshold procedure.</strong> If agency policy calls for a Privacy Threshold Assessment (PTA), complete it first. Document the fields, purpose and findings. <a href="${gsa}">GSA’s policy ↗</a> is one agency example.</li>
  <li><strong>Determine whether a Privacy Impact Assessment (PIA) applies.</strong> Check the technology and the new collection of information separately. Record any exclusion.</li>
  <li><strong>Complete the required PIA.</strong> Ask the chief information officer or equivalent official to review it. Publish it where practicable, protecting sensitive details.</li>
</ol>`;

function next(map, s) {
  return `<div class="next"><h4>What happens next?</h4>${s.question && !s.inherited_from && s.question !== titles[s.id] ? `<p>${escape(expandTerms(s.question))}</p>` : ""}${Object.keys(
    outcomes,
  )
    .filter((key) => key in s.transitions)
    .map((key) => {
      const id = s.transitions[key],
        dest = map.steps[id];
      let instruction = outcomes[key];
      if (s.id === "release" && key === "yes")
        instruction = "Yes · review each field";
      if (s.id === "urgent" && key === "yes")
        instruction = "Yes · after containment";
      if (key === "no")
        instruction = s.id === "urgent" ? "No incident" : "No · explain why";
      if (key === "yes" && instruction === "Yes")
        instruction = "Yes · finish review";
      if (key === "blocked" && id === s.id)
        return `<div><strong>Blocked</strong><span>Pause here until the agency can document its authority.</span></div>`;
      return `<div><strong>${instruction}</strong>${dest ? `<a href="#${id}">${number(dest.position)} · ${escape(titles[id])}</a>` : escape(map.outline.conventions[id])}</div>`;
    })
    .join("")}</div>`;
}

function subactivities(s, data) {
  const groups = data.children.get(s.id);
  return `<details class="subactivities">
    <summary>Checks and sub-activities <small>${groupCount(groups.length)}</small></summary>
    <p>Open a group to see the individual checks. Some depend on the answer to an earlier question.</p>
    <ol role="list">${groups
      .map((node, i) => {
        const ref = data.sources[node.origin.source];
        return `<li><details class="subnode" data-node="${node.id}">
        <summary><span class="mono">${number(i + 1)}</span><span>${escape(groupTitles[node.id] || node.title)}</span></summary>
        <p>${escape(node.id === "mission.statute" ? "Check the current law before relying on an older version of the federal security rules." : node.summary)}</p>
        <small><a href="${escape(ref.url)}">${escape(ref.label)} ↗</a></small>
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
const terms = {
  CIO: "chief information officer",
  CISO: "chief information security officer",
  AO: "authorizing official",
  SOC: "security operations center",
  PRA: "Paperwork Reduction Act",
  CUI: "controlled unclassified information",
  PIA: "Privacy Impact Assessment",
  SORN: "system of records notice",
  OMB: "Office of Management and Budget",
  CISA: "Cybersecurity and Infrastructure Security Agency",
};
function expandTerms(text) {
  return text
    .replace(/\b[A-Z]{2,}\b/g, (word) => terms[word] || word)
    .replace(/^./, (c) => c.toUpperCase());
}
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
    <div class="reading">
      <div class="decision-copy"><h3>${escape(titles[s.id])}</h3>
      ${s.inherited_from ? `<p>Applies after a yes at <a href="#sorn">the system of records decision</a>.</p>` : ""}
      <p>${escape(n.why)}</p>
      ${s.id === "release" ? '<p class="case-note">For example, an agency might approve a county map while withholding the addresses behind it. Check the download as well as the map.</p>' : ""}
      ${s.id === "pia" ? privacy : ""}
      ${s.id === "facility" || (s.id === "model" && r === "agency") ? '<p><a href="../cloud/#services">Review a cloud service under the multi-cloud route →</a></p>' : ""}
      </div>
      <div class="support"><dl>
        <div><dt>Who</dt><dd>${escape(expandTerms(s.owner))}</dd></div>
        <div><dt>When</dt><dd>${escape(n.when || s.timing)}</dd></div>
        ${s.repeat ? `<div><dt>Repeat for</dt><dd>${escape(s.repeat)}</dd></div>` : ""}
        <div><dt>What to keep</dt><dd>${escape(expandTerms(s.evidence))}</dd></div>
        <div><dt>Key source</dt><dd><a href="${escape(ref.url)}">${escape(ref.label)} ↗</a> · ${escape(ref.authority)}</dd></div></dl>
      </div>
      ${next(map, s)}
      <div class="further">
      ${subactivities(s, actions)}
      <details><summary>Detailed instructions</summary><h4>${escape(s.title)}</h4><p>${escape(s.action)}</p>
        ${expandTerms(s.owner) !== s.owner ? `<p>Owner in the source record · ${escape(s.owner)}</p>` : ""}${expandTerms(s.evidence) !== s.evidence ? `<p>Evidence · ${escape(s.evidence)}</p>` : ""}
      </details>
      ${sources(maps, r, s, passages)}
      ${planLinks[s.id] ? `<p class="plan-ref"><a href="../rmf/${planLinks[s.id]}/">See the standalone example · ${planLinks[s.id][0].toUpperCase() + planLinks[s.id].slice(1)} ${arrow}</a> <small>Risk Management Framework (RMF)${s.id === "tailor" ? " · Follow each safeguard through selection, implementation and testing." : ""}</small></p>` : ""}
      <div class="step-tools"><button data-guide hidden>Walk through this activity</button><button data-copy hidden>Copy archive citation</button></div>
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
        title: titles[key],
        why: notes[key].why,
        groupTitles: Object.fromEntries(
          actions.steps[key].sets
            .filter((k) => groupTitles[k])
            .map((k) => [k, groupTitles[k]]),
        ),
        sets: actions.steps[key].sets,
        plan: planLinks[key],
        owner: expandTerms(s.owner),
        timing: notes[key].when || s.timing,
        position: s.position,
        transitions: s.transitions,
        inherited_from: s.inherited_from,
        repeat: s.repeat,
        uri: s.uri,
        question: s.question && expandTerms(s.question),
        evidence: expandTerms(s.evidence),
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
    ${sourceGuide(map)}
    ${index(map, actions)}
    <div class="register wrap">
      ${map.outline.stages
        .map(
          (stage, i) => `<section id="phase-${i + 1}" class="phase">
        <div class="split chapter"><div><span class="mono">Phase ${number(i + 1)}</span><h2>${phases[i][1]}</h2><p>${phases[i][2]}</p></div>
        <div class="permit"><h3>For the permit website</h3><p>${routeExamples[id][i]}</p><details><summary>More about this phase</summary><p>${escape(stage.application)}</p></details></div></div>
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
  const pages = { "": home(bundle.catalog, scopes, bundle.maps) };
  for (const id of Object.keys(models))
    pages[id + "/"] = route(bundle, id, passages, actions, scopes[id]);
  return pages;
}
