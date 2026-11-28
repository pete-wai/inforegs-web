import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { stackOverview, sourceLayers } from "./stack-overview.mjs";
import { sourceStack } from "./source-stack.mjs";
import { activityStack } from "./activity-stack.mjs";
import { createHash } from "node:crypto";

const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const historyNotes = JSON.parse(
  await readFile(new URL("../metadata/history.json", import.meta.url), "utf8"),
);
const contexts = JSON.parse(
  await readFile(new URL("../metadata/context.json", import.meta.url), "utf8"),
);
const fullDocuments = JSON.parse(
  await readFile(
    new URL("../metadata/documents.json", import.meta.url),
    "utf8",
  ),
);
const review = "November 27, 2026";
const base = "https://pwai.dev/inforegs-web/";
const hash = (step) =>
  "p-" +
  createHash("sha256")
    .update(step.locator + "\n" + step.quote)
    .digest("hex")
    .slice(0, 12);
const codeFor = (doc) => {
  const memo = doc.match(/^m(\d{2})(\d{2})$/);
  if (memo) return "OMB M-" + memo[1] + "-" + memo[2];
  const directive = doc.match(/^(bod|ed)(\d{2})(\d{2})/);
  return directive
    ? directive[1].toUpperCase() + " " + directive[2] + "-" + directive[3]
    : "";
};
const statutoryNames = {
  "44usc3504": "Paperwork Reduction Act",
  "44usc3506": "Paperwork Reduction Act",
  "44usc3507": "Paperwork Reduction Act",
  "44usc3511": "OPEN Government Data Act",
  "44usc3553": "Federal Information Security Modernization Act",
  "44usc3554": "Federal Information Security Modernization Act",
  "44usc3555": "Federal Information Security Modernization Act",
  "44usc3613": "FedRAMP Authorization Act",
  "44usc3614": "FedRAMP Authorization Act",
  "44usc3101": "Federal Records Act",
  section508: "Section 508 of the Rehabilitation Act",
  "5usc552": "Freedom of Information Act",
};
function documentTitle(s) {
  const code = codeFor(s.doc);
  if (code && !s.title.includes(code.replace("OMB ", "")))
    return code + " · " + s.title;
  const usc = s.doc.match(/^(\d+)usc(\d+[a-z]?)$/);
  if (usc && !s.title.includes("U.S.C."))
    return usc[1] + " U.S.C. § " + usc[2] + " · " + s.title;
  if (s.doc === "section508")
    return "29 U.S.C. § 794d · Section 508 accessibility requirements";
  return s.title;
}
const arrow = '<span aria-hidden="true">↗</span>';
const mark =
  '<svg viewBox="0 0 36 36" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"><path d="m3 11 15-7 15 7-15 7zM3 17l15 7 15-7M3 23l15 7 15-7"/></g></svg>';
function short(s) {
  if (s.doc === "a130") return "OMB Circular A-130";
  return documentTitle(s).split(/ · |: /)[0];
}
function page(route, title, desc, body, section = "", footerDirectory = "") {
  const root = "../".repeat(route.split("/").filter(Boolean).length) || "./";
  const nav = [
    ["#requirements-stack", "Requirements stack"],
    ["activities/", "Activities"],
    ["sources/", "Sources"],
    ["coverage/", "Coverage"],
  ];
  return `<!doctype html><html lang="en" data-type="software" data-radius="sharp"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="page-type" content="software"><meta name="site-kind" content="software"><meta name="theme-color" content="#0f1f10"><title>${escape(title)} · InfoRegs</title><meta name="description" content="${escape(desc)}"><meta property="og:title" content="${escape(title)} · InfoRegs"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image"><meta property="og:image" content="${base}share.jpg"><meta property="og:url" content="${base + route}"><meta property="og:description" content="${escape(desc)}"><link rel="canonical" href="${base + route}"><link rel="icon" href="${root}icon.svg"><link rel="preload" href="${root}fonts/geist.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${root}style.css"><link rel="stylesheet" href="${root}kit/motion/motion.css"><link rel="stylesheet" href="${root}chrome.css"><link rel="stylesheet" href="${root}statutes.css"><link rel="stylesheet" href="${root}layout-finish.css">${route === "" ? '<link rel="stylesheet" href="stack.css"><link rel="stylesheet" href="source-stack.css"><link rel="stylesheet" href="activity-stack.css"><script defer src="stack.js"></script>' : ""}<script>document.documentElement.classList.add("m-enter");setTimeout(()=>document.documentElement.classList.add("m-enter-done"),700)</script><script type="module" src="${root}kit/motion/motion.js"></script><script defer src="${root}app.js"></script></head><body><header class="nav"><a class="skip skip-link" href="#main">Skip to content</a><div class="wrap bar"><a class="brand" href="${root}">${mark}InfoRegs</a><nav aria-label="Main navigation">${nav.map(([r, n]) => `<a href="${root + r}" ${section === r ? 'aria-current="page"' : ""}>${n}</a>`).join("")}</nav></div></header><main id="main" tabindex="-1">${body}</main>${footerDirectory ? `<footer class="closing site-footer home-footer"><div class="wrap home-footer__inner">${footerDirectory}<div class="site-footer__closing"><div class="site-footer__about"><a class="brand" href="${root}">${mark}InfoRegs</a><p>Independent federal policy research</p></div><nav class="site-footer__nav" aria-label="Footer navigation">${nav.map(([r, n]) => `<a href="${root + r}">${n}</a>`).join("")}</nav></div></div></footer>` : `<footer class="site-footer"><div class="wrap site-footer__inner"><div class="site-footer__about"><a class="brand" href="${root}">${mark}InfoRegs</a><p>Independent federal policy research</p></div><nav class="site-footer__nav" aria-label="Footer navigation">${nav.map(([r, n]) => `<a href="${root + r}">${n}</a>`).join("")}</nav></div></footer>`}</body></html>`;
}
async function save(dist, route, html) {
  const dir = path.join(dist, route);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, "index.html"), html);
}
function collect(activities) {
  const docs = new Map();
  for (const a of activities)
    for (const s of a.steps) {
      if (!/^[a-zA-Z0-9_-]+$/.test(a.id) || !/^[a-zA-Z0-9_-]+$/.test(s.doc))
        throw Error("Unsafe content slug: " + a.id + " / " + s.doc);
      if (!docs.has(s.doc))
        docs.set(s.doc, {
          ...s,
          title: documentTitle(s),
          dates: new Set(),
          passages: new Map(),
          activities: new Map(),
        });
      const d = docs.get(s.doc),
        id = hash(s);
      d.dates.add(s.date);
      if (!d.passages.has(id))
        d.passages.set(id, { ...s, activities: new Map() });
      d.passages.get(id).activities.set(a.id, a);
      d.activities.set(a.id, a);
    }
  return docs;
}
const label = (s) =>
  `<span class="tag ${escape(s.kind.toLowerCase())}">${escape(s.kind)}</span>`;
const urlFor = (s, root) => root + "sources/" + s.doc + "/#" + hash(s);
const listLink = (a, root) =>
  `<a class="row" href="${root}activities/${a.id}/"><span>${escape(a.title)}</span>${arrow}</a>`;
// Each connector is supported by a passage in the corresponding activity.
const mapPaths = [
  {
    id: "trace-categorization",
    name: "Categorization",
    link: "authorizes",
    next: "names both",
    source: [
      "44usc3504",
      "Paperwork Reduction Act",
      "Authority of the OMB Director",
    ],
    policy: ["a130", "OMB Circular A-130", "Security categorization"],
    results: [
      ["fips199", "FIPS 199", "Impact levels"],
      ["sp800-60v1", "NIST SP 800-60", "Information types"],
    ],
  },
  {
    id: "controls",
    name: "Control selection",
    link: "makes binding",
    next: "points to",
    source: ["40usc11331", "40 U.S.C. § 11331", "Federal standards authority"],
    policy: ["fips200", "FIPS 200", "Minimum security requirements"],
    results: [
      [
        "activity",
        "Select system controls",
        "Baseline selection and tailoring",
      ],
    ],
  },
  {
    id: "vulnerability-remediation",
    name: "Vulnerabilities",
    link: "authorizes",
    next: "requires",
    source: ["44usc3553", "44 U.S.C. § 3553", "Binding operational directives"],
    policy: ["bod2604", "CISA BOD 26-04", "Prioritizing security updates"],
    results: [
      [
        "activity",
        "Remediate vulnerabilities",
        "Federal civilian executive branch",
      ],
    ],
  },
  {
    id: "cloud",
    name: "Cloud services",
    link: "directs OMB",
    next: "defines",
    source: ["44usc3614", "FedRAMP Authorization Act", "Scope of cloud policy"],
    policy: ["m2415", "OMB M-24-15", "Government-wide cloud policy"],
    results: [
      ["activity", "Check FedRAMP scope", "Assess the service and its use"],
    ],
  },
];
function heroMap(activities) {
  const panels = mapPaths.map((path, index) => {
    const activity = activities.find((a) => a.id === path.id);
    function node(nodeData, position) {
      const [id, name, note] = nodeData;
      const step = activity.steps.find((s) => s.doc === id);
      if (!step && id !== "activity")
        throw Error("Missing mapped passage " + id);
      const url = step ? urlFor(step, "") : "activities/" + activity.id + "/";
      return `<a class="node n${position}" href="${url}"><small>${step ? label(step) : '<span class="tag">Activity</span>'}<time>${step ? escape(step.date.slice(0, 4)) : ""}</time></small><strong>${escape(name)}</strong><span>${escape(note)}</span></a>`;
    }
    const resultKind =
      path.results[0][0] === "activity"
        ? "Owner activity"
        : "Technical sources";
    return `<div class="map-panel" id="map-${path.id}" ${index ? "hidden" : ""}><div class="diagram"><svg class="relationship-lines" aria-hidden="true" focusable="false"></svg><div class="layer"><div class="layername">Statutory basis</div>${node(path.source, 0)}</div><div class="connector"><span>${path.link}</span></div><div class="layer"><div class="layername">Implementing instrument</div>${node(path.policy, 1)}</div><div class="connector ${path.results.length > 1 ? "fork" : ""}"><span>${path.next}</span></div><div class="layer"><div class="layername">${resultKind}</div>${path.results.map((n, i) => node(n, i + 2)).join("")}</div></div><div class="mapfoot"><span>${escape(activity.title)}</span><a class="button path-button" href="activities/${activity.id}/">Read this path →</a></div></div>`;
  });
  return `<div class="map app-frame" data-visual data-diagram><div class="maphead"><b><i></i> Authority map</b><label for="map-path">Path <select id="map-path">${mapPaths.map((p) => `<option value="map-${p.id}">${p.name}</option>`).join("")}</select></label></div>${panels.join("")}</div>`;
}
function home(activities, docs) {
  const passages = [...docs.values()].reduce((total, doc) => total + doc.passages.size, 0);
  const sourceOptions = [...docs.values()].sort((a, b) => short(a).localeCompare(short(b)))
    .map(s => `<option value="${escape(s.doc)}">${escape(short(s))}</option>`).join("");
  const body = `<section class="stack-intro" id="requirements-stack" data-enter><div class="wrap stack-lead">
    <div><p class="stack-kicker">Federal civilian systems · Reviewed ${review}</p><h1>Requirements stack</h1>
    <p class="stack-deck">Explore the authorities that govern federal information systems and the work each one requires.</p>
    <dl class="stack-counts"><div><dt>Activities</dt><dd><a href="#activity-atlas">${activities.length}</a></dd></div><div><dt>Sources</dt><dd><a href="#all-sources">${docs.size}</a></dd></div><div><dt>Distinct passages</dt><dd>${passages}</dd></div></dl>
    <a class="stack-coverage" href="coverage/">Coverage and applicability ↗</a></div>${sourceLayers(docs)}
    </div></section>
    <section class="stack-sources" id="all-sources"><div class="wrap"><div class="stack-source-head"><div><h2>Sources in the stack</h2><p>Select a source to see the activities it supports. Years identify cited provisions or editions.</p></div><a href="#activity-atlas" data-show-all>View all ${activities.length} activities ↓</a></div>${sourceStack(docs, {escape, short, statutoryNames})}</div></section>
    <div class="stack-tools" hidden><div class="wrap stack-tool-row"><label>Filter activities by source <select id="register-source"><option value="">All sources</option>${sourceOptions}</select></label><button type="button" id="reset-register" hidden>Clear filter</button><span id="register-status" role="status"></span></div></div>
    <section class="activity-atlas" id="activity-atlas"><div class="wrap"><div class="atlas-intro"><div><h2>Activities in the stack</h2><p>Each entry pairs an activity with its cited passages, colored by source type. Select a title to read the action, scope, and evidence.</p><a href="#authority-map">Explore four guided paths →</a></div>${stackOverview(activities, escape)}</div>
    <ol class="atlas-list">${activities.map((a,i) => `<li data-atlas-docs="${escape([...new Set(a.steps.map(s => s.doc))].join(" "))}"><a href="#requirement-${escape(a.id)}"><small>${String(i+1).padStart(2,"0")}</small><span>${escape(a.title)}</span><span class="atlas-evidence" aria-label="${a.steps.length} cited passages">${a.steps.map(s=>`<i data-kind="${escape(s.kind)}"></i>`).join("")}</span></a></li>`).join("")}</ol></div></section>
    ${activityStack(activities, {escape, short, urlFor})}
    <section class="explorer guided-paths" id="authority-map" aria-labelledby="explorer-title"><div class="wrap" data-moment="cursor-spotlight"><h2 id="explorer-title">Four guided authority paths</h2><p>Follow a documented connection from statute to implementation.</p>${heroMap(activities)}</div></section>
    <script type="module" src="kit/moments/moments.js"></script>`;
  return page("", "Federal system requirements", "Explore all reviewed sources, activities, and cited passages in the federal requirements stack.", body, "#requirements-stack");
}
const crumb = (path, title) => `<a class="crumb" href="${path}">← ${title}</a>`;
function activity(a) {
  const root = "../../";
  const sources = [...new Map(a.steps.map((s) => [s.doc, s])).values()];
  const body = `<div class="wrap article">${crumb("../", "Activities")}<p class="eyebrow">System owner’s guide</p><h1>${escape(a.title)}</h1><p class="lead">${escape(a.action)}</p><div class="columns"><aside><h2>Application</h2><dl>${[
    ["Responsible party", a.actor],
    ["Timing", a.when],
    ["Scope", a.scope],
  ]
    .map(([l, v]) => `<dt>${l}</dt><dd>${escape(v)}</dd>`)
    .join(
      "",
    )}</dl><p class="fine">Edition reviewed ${review}</p></aside><div class="reading"><h2>Authority for this activity</h2>${a.steps.map((s) => `<article><div class="meta">${label(s)} ${escape(s.date)}</div><h3><a href="${urlFor(s, root)}">${escape(short(s))}</a></h3><p>${escape(s.relation)}</p><blockquote>${escape(s.quote)}</blockquote><a class="citation" href="${urlFor(s, root)}">${escape(s.locator)} · Read passage →</a></article>`).join("")}<h2>Complete sources</h2>${sources.map((s) => `<a class="row" href="${escape(s.url)}"><span>${escape(short(s))}</span>${arrow}</a>`).join("")}</div></div></div>`;
  return page(
    "activities/" + a.id + "/",
    a.title,
    a.action,
    body,
    "activities/",
  );
}
function sourceContext(step, id) {
  const context = contexts[step.doc]?.[id.slice(2)];
  if (!context) return "";
  const blocks = context.text
    .split(/\n\s*\n/)
    .map((text) => "<p>" + escape(text) + "</p>")
    .join("");
  return `<details class="source-context"><summary>Read surrounding text</summary>${blocks}<a class="citation" href="${escape(context.url)}">${escape(context.locator)} ↗</a></details>`;
}
function reader(d) {
  const historyNote = historyNotes[d.doc];
  const passages = [...d.passages.entries()];
  const neighbors = new Map();
  for (const activity of d.activities.values()) {
    for (const step of activity.steps) {
      if (step.doc !== d.doc && !neighbors.has(step.doc)) {
        neighbors.set(step.doc, { step, activity });
      }
    }
  }
  const related = [...neighbors.values()]
    .map(
      ({ step, activity }) =>
        `<p><a href="../${step.doc}/">${escape(short(step))}</a><br><small>Used in <a href="../../activities/${activity.id}/">${escape(activity.title)}</a></small></p>`,
    )
    .join("");
  return page(
    "sources/" + d.doc + "/",
    short(d),
    d.title,
    `<div class="wrap article">${crumb("../", "Source index")}<div class="meta">${label(d)} ${escape(d.issuer)} · ${d.dates.size > 1 ? "See passage dates" : escape(d.date)}</div><h1>${escape(d.title)}</h1><a class="button ink" href="${escape(fullDocuments[d.doc] || d.url)}">Read complete source ${arrow}</a><div class="columns"><aside><h2>Selected passages</h2>${passages.map(([id, s]) => `<a class="toc" href="#${id}">${escape(s.locator)}</a>`).join("")}<p class="fine">Excerpts from the cited edition. Each block is a separate selection.</p>${related ? '<h2 class="also">Sources used together</h2><div class="related">' + related + "</div>" : ""}</aside><div class="reading">${historyNote ? '<div class="history"><h2>Legislative history</h2><p>' + escape(historyNote.text) + ' <a href="' + escape(historyNote.url) + '">Source ↗</a></p></div>' : ""}<h2>Source text</h2>${passages.map(([id, s]) => `<article id="${id}"><h3>${escape(s.locator)}</h3><p class="meta">${escape(s.issuer)} · ${escape(s.date)}</p><blockquote>${escape(s.quote)}</blockquote>${sourceContext(s, id)}<a class="citation" href="#${id}">Link to passage</a> · <a class="citation" href="${escape(s.url)}">Official source ↗</a><h4>Related activities</h4>${[...s.activities.values()].map((a) => listLink(a, "../../")).join("")}</article>`).join("")}</div></div></div>`,
    "sources/",
  );
}
function directory(isSource, activities, docs) {
  const section = isSource ? "sources/" : "activities/",
    name = isSource ? "Source index" : "System owner activities";
  const entries = isSource
    ? [...docs.values()].map((d) => ({
        href: d.doc + "/",
        title: d.title,
        meta: d.kind + " · " + d.date,
        blurb: d.issuer,
        passages: [...d.passages.entries()].map(([id, p]) => ({
          id,
          locator: p.locator,
          quote: p.quote,
        })),
        terms: [
          d.doc,
          statutoryNames[d.doc] || "",
          ...[...d.passages.values()].flatMap((s) => [s.locator, s.quote]),
        ],
      }))
    : activities.map((a) => ({
        href: a.id + "/",
        title: a.title,
        meta: [...new Set(a.steps.map((s) => s.kind))].join(" / "),
        blurb: a.action,
        terms: [
          a.actor,
          a.scope,
          a.when,
          ...a.steps.flatMap((s) => [
            s.doc,
            statutoryNames[s.doc] || "",
            documentTitle(s),
            s.locator,
            s.quote,
          ]),
        ],
      }));
  entries.sort((a, b) => a.title.localeCompare(b.title, "en"));
  return page(
    section,
    name,
    "Search the reviewed federal requirements and their source passages.",
    `<div class="wrap article"><p class="eyebrow">Federal information systems</p><h1>${name}</h1><form class="search" role="search"><label for="q">Search ${isSource ? "sources" : "activities"} and passages</label><div><input type="search" id="q" name="q" placeholder="Title, citation, or passage text"><button>Search</button></div></form><p id="count" aria-live="polite">${entries.length} results</p><div class="results">${entries.map((e) => `<div class="result" data-terms="${escape(e.terms.join(" "))}"><a class="entry" href="${e.href}"><div><small>${escape(e.meta)}</small><h2>${escape(e.title)}</h2><p>${escape(e.blurb)}</p></div>${arrow}</a>${(e.passages || []).map((p) => `<a class="passage-hit" hidden href="${e.href}#${p.id}"><small>${escape(p.locator)}</small><q>${escape(p.quote)}</q></a>`).join("")}</div>`).join("")}</div></div>`,
    section,
  );
}
export async function render(dist, activities) {
  const pending = activities.filter((a) => a.status === "unverified");
  activities = activities.filter((a) => a.status !== "unverified");
  const docs = collect(activities);
  await save(dist, "", home(activities, docs));
  for (const a of activities)
    await save(dist, "activities/" + a.id, activity(a));
  for (const d of docs.values())
    await save(dist, "sources/" + d.doc, reader(d));
  for (const source of [true, false])
    await save(
      dist,
      source ? "sources" : "activities",
      directory(source, activities, docs),
    );
  await save(
    dist,
    "coverage",
    page(
      "coverage/",
      "Coverage and sources",
      "Scope, evidence, and review dates for InfoRegs.",
      `<div class="wrap article"><p class="eyebrow">About the edition</p><h1>Coverage and sources</h1><div class="prose"><p class="lead">This edition traces ${activities.length} activities to ${docs.size} cited sources for federal civilian systems. Source review date: ${review}.</p><h2>What the numbers measure</h2><p>The source index counts the documents and Code sections cited in this edition. Each activity identifies a responsible party, timing, and scope. One passage can support several activities. An entry in the InfoRegs archive alone does not establish present applicability.</p><h2>Open review items</h2><p>The current catalog omits entries with unresolved status. ${pending.length} activities are held for this check. The review covers the active CISA directive list and selected duties under those directives. Provision-level reconciliation continues across OMB memoranda, statutory duties, and program rules. A missing entry is not evidence that a system has no duty.</p><h2>How to read a path</h2><p>A statute can direct OMB to issue policy. A circular can then require an agency to use a named standard. Read the relationship beside each passage: two documents can govern the same activity without one having authorized the other.</p><h2>Scope and editions</h2><p>The selections cover cross-agency civilian duties. Check the scope of each provision for contractor-operated systems, classified information, and national security systems. Individual agencies and contracts can impose additional conditions. Each source page links to its complete official text.</p><p>This is a dated research edition. The catalog covers the passages reviewed for this project. It does not establish exhaustive coverage of current federal duties. Dates on sources refer to the cited enactment or publication. An amendment or a later implementation deadline can have a different date.</p></div></div>`,
      "coverage/",
    ),
  );
}
