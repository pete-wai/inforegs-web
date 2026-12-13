import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { escape as e, page } from "./render.mjs";

const phases = {
  prepare: [
    "Define the system",
    "Agree on the mission, who can make decisions and what belongs inside the boundary.",
    "System owner and risk lead",
    "Draw the workstation, application, local accounts, storage, removable media and backup copies. Trace each manual transfer. If a network service or another system is essential, redraw the boundary before relying on this example.",
    "A boundary diagram, data flow and list of decision owners.",
  ],
  categorize: [
    "Rate the impact",
    "Consider disclosure, unauthorized changes and loss of availability separately. Use the approved impact to choose a security baseline.",
    "Information owner and security lead",
    "What happens if the only copy of a record changes, a local user reads it without permission or the machine stops working? Document the consequences for each information type. If the approved category differs, switch plans before selecting controls.",
    "An approved impact rating with a rationale for each security objective.",
  ],
  select: [
    "Choose and tailor controls",
    "Start with the approved baseline. Review Privacy independently, decide what applies and assign each control to a named role.",
    "System owner, security and privacy leads",
    "For AC-2, decide which local accounts are permitted, who approves them and how often to review them. Assign responsibility on this system. If a control assumes a connection that does not exist, document the facts and obtain review before changing its scope.",
    "A tailored control list with owners, parameter values, alternatives and approvals.",
  ],
  implement: [
    "Put controls in place",
    "Apply each selected statement with its full context. Document the actual settings, procedures and deviations.",
    "Implementers and control owners",
    "For AC-2, configure the permitted account types on the workstation. Compare local permissions with approved roles, record how access is removed and retain a dated configuration record.",
    "An updated system plan and evidence of how each control operates.",
  ],
  assess: [
    "Check that controls work",
    "Plan the assessment first. Choose methods and samples for the applicable objectives, record findings and retest corrections.",
    "Assessment lead and control owners",
    "For AC-2, compare a sample of local accounts with approvals. Ask the account manager about removals and check a test account through the removal process. Record any discrepancy, its impact and the retest result.",
    "An assessment report, unresolved findings and a remediation plan.",
  ],
  authorize: [
    "Decide whether to operate",
    "Give the authorizing official a clear record of the system, open findings, residual risks and proposed operating conditions.",
    "Authorizing official",
    "If local account reviews are overdue, describe the exposure, interim measures and remediation date. Record the official’s decision and conditions. Keep operation on hold if authorization is absent or denied.",
    "A signed decision covering the boundary, conditions and review triggers.",
  ],
  monitor: [
    "Review changes and risk",
    "Revisit controls when the monitoring schedule or a change calls for it. Carry findings back to the people who can act.",
    "System owner and authorizing official",
    "Compare local accounts and settings with the approved record. A new connection, central login service or external backup changes this example. Revisit the boundary and impact, then determine which controls and decisions need review.",
    "A current risk record, reassessment results and decisions about changes or retirement.",
  ],
};
const keys = Object.keys(phases);
const detail = ["select", "implement", "assess", "monitor"];
const refs = {
  rmf: "SP 800-37 Rev. 2",
  base: "SP 800-53B",
  controls: "SP 800-53 Rev. 5",
  assess: "SP 800-53A Rev. 5",
};
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const n = (x) => x.toLocaleString("en-US");
const num = (x) => String(x).padStart(2, "0");
const dir = (name) => (name === "moderate" ? "" : name + "/");
const profile = (p) =>
  cap(p.baseline) + (p.include_privacy ? " + Privacy" : "");
const join = (rows, fn) => rows.map(fn).join("");
const link = (key, label) => `<a href="${key}">${label}</a>`;

// A tray contains four rows of 18 blocks. Draw from the back to the front.
// The last block in each tray can represent fewer than 25 work items.
function tray(total) {
  const blocks = Math.ceil(total / 25);
  assert(blocks <= 72);
  let tiles = "";
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 18; x++) {
      const full = x * 4 + y < blocks;
      tiles += `<g transform="translate(${53 + 11 * x - 8 * y} ${-32 + x * 2 + y * 6})">${
        full
          ? '<path d="M0 0l10 2v-12L0 -12Z" fill="var(--shade)"/><path d="M0 0l-7 5v-12l7 -5Z" fill="var(--edge)"/><path d="M0 -12l10 2 -7 5 -10 -2Z" fill="currentColor"/><path d="M-7 5l10 2 7 -5v-12l-7 5 -10 -2Z" fill="var(--edge)"/><path d="M3 -5V7"/>'
          : '<path opacity=".33" d="M0 0l10 2 -7 5 -10 -2Z"/>'
      }</g>`;
    }
  return `<svg class="tray" viewBox="0 -50 300 100" fill="none" stroke="currentColor" stroke-linejoin="round" aria-hidden="true">
 <path d="M10 -8L50 -38 260 0 220 30Z" fill="var(--surface)"/>
 <path d="M10 -8v9l210 38v-9Z" fill="var(--edge)"/><path d="M220 30l40 -30v9l-40 30Z" fill="var(--shade)"/>
 <path d="M18 -2l193 35M260 4h40" stroke-dasharray="3 3"/><circle cx="260" cy="4" r="2.6" fill="currentColor"/>
 <g stroke-width=".78">${tiles}</g></svg>`;
}
function overview(p) {
  const totals = keys.map((k) => p.phases[k].total);
  const total = totals.reduce((a, b) => a + b);
  const system = keys.reduce((a, k) => a + p.phases[k].system, 0);
  return `<section class="dark route-hero"><div class="wrap scope-layout rmf-hero">
 <div><p class="eyebrow">Standalone system · ${profile(p)}</p>
 <h1>Risk Management Framework</h1>
 <p class="hero__lead">One workstation runs the application and stores its records locally. It uses no other systems and assumes no inherited controls.</p>
 <div class="scope-sum"><div><strong>${n(total)}</strong><span>RMF activities</span></div>
 <p>${system} system checkpoints + ${n(total - system)} tasks across ${p.controls} controls and enhancements</p></div>
 <p class="scope-note">These counts describe the starting plan before tailoring. Keep them separate from delivery route totals.</p>
 <div class="buttons"><a class="btn primary" href="prepare/">Start with Prepare →</a><a class="btn" href="select/#ac-2">Follow AC-2</a></div></div>
 <figure class="rmf-map" aria-label="Work by RMF phase">
 ${join(keys, (k, i) => `<a class="phase-tray ${totals[i] === Math.max(...totals) ? "peak" : ""}" href="${k}/">${tray(totals[i])}<span class="mono">${num(i + 1)}</span><span>${cap(k)}</span><strong>${n(totals[i])}</strong><span aria-hidden="true">↗</span></a>`)}
 <figcaption>Each block represents up to 25 activities. Gold marks the largest phase.</figcaption>
 </figure></div></section>
 <div class="wrap plan-intro split"><div><h2>What counts as work?</h2><p>Each system checkpoint counts once, with its checks listed beneath it. Control tasks include scope and ownership decisions, parameter choices, implementation statements, assessment objectives and recurring reviews. Method options and evidence examples do not add to the total.</p></div>
 <div><h3>Try one control</h3><p>Follow Account Management (AC-2) from the first scope decision to the next account review. Each link opens the same control in a different phase.</p>${controlLinks("ac-2", null, "", null)}</div></div>
 <section class="wrap phase-list"><h2>Seven phases, one system</h2>
 ${join(keys, (k, i) => `<a href="${k}/"><span class="mono">${num(i + 1)}</span><div><h3>${cap(k)}</h3><p>${phases[k][1]}</p></div><span>${n(totals[i])} activities →</span></a>`)}</section>`;
}
function settings(p, k, root) {
  const href = (b, priv) =>
    root + dir(b + (priv ? "-privacy" : "")) + (k ? k + "/" : "");
  const extra = Object.values(p.links).filter((v) => !v).length;
  return `<div class="dark plan-settings"><div class="wrap">
 <nav aria-label="Security baseline"><span class="mono">Baseline</span>${join(["low", "moderate", "high"], (b) => `<a href="${href(b, p.include_privacy)}" ${p.baseline === b ? 'aria-current="true"' : ""}>${cap(b)}</a>`)}</nav>
 <a class="privacy-switch" href="${href(p.baseline, !p.include_privacy)}"><span aria-hidden="true">${p.include_privacy ? "✓" : "+"}</span> ${p.include_privacy ? "Remove" : "Add"} Privacy</a>
 <span>${extra ? extra + " Privacy-only additions · shared controls counted once" : "Review Privacy separately at every impact level."}</span></div></div>`;
}
function controlLinks(id, k, prefix, c) {
  return `<div class="plan-links">${join(detail, (q) => {
    const title = cap(q) + (c ? " (" + c.work[q].length + ")" : "");
    return q === k
      ? `<strong>${title}</strong>`
      : link(prefix + q + "/#" + id, title);
  })}</div>`;
}
function sources(data, p, bundle) {
  return `<div class="split"><div><h2>Scope and sources</h2><p>This example covers control planning within the RMF. Agency decisions, additional requirements and system-specific tailoring remain open. Changing the plan leaves the three Moderate delivery routes unchanged. This guide cannot authorize operation.</p>
 <p>${link("https://csrc.nist.gov/projects/risk-management/about-rmf", "NIST RMF overview ↗")}</p>
 ${join(Object.keys(refs), (s) => `<p>${link(data.sources[s], refs[s] + " ↗")}</p>`)}</div>
 <div><h3>InfoRegs edition</h3><p>Reviewed ${bundle.catalog.reviewed}. Plan task IDs belong to their phase and control. Use the master identifiers for archive lookups.</p>
 <details><summary>Archive and profile references</summary><p>Action release</p><code>${data.version}</code>
 ${join(Object.entries(p.inputs), ([name, r]) => `<p>${link(e(r.url), name + " ↗")}</p>`)}
 ${join(Object.entries(bundle.maps), ([id, m]) => `<p>${cap(id)} route · tailoring</p><code>${m.steps.tailor.uri}</code>`)}</details></div></div>`;
}

function tick(id, label) {
  return `<label class="tick" hidden><input type="checkbox" data-work="${e(id)}"> Reviewed<span class="sr"> ${e(label)}</span></label>`;
}
function checkpoint(item, actions, bundle) {
  const node = actions.byId.get(item.id),
    ref = actions.sources[node.origin.source];
  const parent = item.id.split(".")[0];
  const checks = item.checks.map((t) =>
    t
      .replace(
        "Record trust boundaries and external owners",
        "Record the local boundary and confirm that no outside system is involved",
      )
      .replace(
        "Check control drift, logging, exposures and provider reports",
        "Check local control drift, logs and exposures",
      ),
  );
  return `<article class="checkpoint" id="${item.id}"><h3>${e(item.title)}</h3><ol>${join(checks, (t) => `<li>${e(t)}</li>`)}</ol>
 ${item.id === "monitor.continuous.change" ? "<p>Follow these checks if the answer is yes. Leave uncertainty open.</p>" : ""}
 ${tick(item.id, item.title)}
 <details><summary>Source and archive identifiers</summary>
 ${link(e(ref.url), e(ref.label) + " ↗")}<code>${item.uri}</code>
 ${join(Object.values(bundle.maps), (m) => (m.steps[parent] ? `<code>${m.steps[parent].uri}</code>` : ""))}</details></article>`;
}
function parameterText(text) {
  return e(text).replace(/\{\{ insert: param, ([a-z0-9_.-]+) \}\}/g, (_, id) =>
    link("#" + id, id),
  );
}
function task(item, control, data, id) {
  let text = item.text;
  if (item.id === id + ".owner")
    text =
      "Assign the local owner and operator. Confirm that no part relies on another system. Document gaps and agree on review triggers.";
  if (item.id === id + ".document")
    text =
      "Record the local implementation and any deviations from the approved plan. Update the control description.";
  if (item.id === id + ".monitor")
    text =
      "At the scheduled review or after a change, reassess how the local control operates. Record drift, findings and follow-up.";
  const param = item.parameter;
  if (param?.select)
    text =
      "Check prescribed values first. " +
      (param.select["how-many"] === "one-or-more"
        ? "Choose one or more"
        : "Choose one") +
      " and record the decision.";
  const links = join(item.links ?? [], (l) => {
    const key = l.href.slice(1);
    const statement = control.work.implement.find(
      (s) => s.id === key || s.context?.some((a) => a.id === key),
    );
    return link(
      "../implement/#" + (statement?.id || id),
      "Statement " + e(key),
    );
  });
  // The archive generally includes the full parent wording in text.
  const context = (item.context ?? []).filter((t) => !text.includes(t.text));
  return `<li id="${e(item.id)}">
 <div class="task-meta"><span>${e(item.id)}${item.locator ? " · " + e(item.locator) : ""}</span> ${link(data.sources[item.source], refs[item.source])}</div>
 ${join(context, (t) => `<p>${e(t.text)}</p>`)}<p>${e(text)}</p>
 ${param?.select ? `<ul>${join(param.select.choice, (t) => `<li>${parameterText(t)}</li>`)}</ul>` : ""}
 ${join(param?.guidelines ?? [], (g) => `<p class="hint">${parameterText(g.prose)}</p>`)}
 ${links ? `<div class="task-meta">${links}</div>` : ""}${tick(item.id, item.id)}</li>`;
}
function controlRow(id, k, p, data) {
  const c = data.controls[id];
  const parent = c.parent_control;
  const uri = p.links[id];
  const tags = [...new Set(c.overlaps.flatMap((t) => [t.group, t.source]))];
  const origin = uri
    ? `<details class="citation"><summary>Master activity URI</summary><code>${uri}</code></details>`
    : "<p>Privacy-only addition for this plan. There is no master activity in this security baseline.</p>";
  return `<details class="control-row" id="${id}" data-family="${e(c.family)}" data-tags="${e(tags.join(" "))}" data-count="${c.work[k].length}">
 <summary><span class="control-id">${e(c.label)}</span><span>${e(c.title)}${!uri ? " · Privacy only" : ""}</span><span class="count">${c.work[k].length}</span></summary>
 <div class="control-body"><small>${e(c.family)} · Profiles · ${c.profiles.map(cap).join(", ")}</small>
 ${parent ? `<p>Enhancement of ${parent in p.links ? link("#" + parent, e(data.controls[parent].label)) : e(parent.toUpperCase()) + " · check the parent separately"}</p>` : ""}
 ${controlLinks(id, k, "../", c)}
 ${k === "assess" ? `<details class="methods"><summary>Assessment methods and evidence</summary><p>Choose suitable methods and samples for each objective. Record the evidence, findings and results of any retest in the approved assessment record.</p>${join(c.methods, (m) => `<h4>${cap(m.method.toLowerCase())}</h4>${join(m.objects, (o) => `<p>${e(o)}</p>`)}`)}</details>` : ""}
 ${c.overlaps.length ? `<details class="methods"><summary>Possible evidence reuse (${c.overlaps.length})</summary><p>Check scope, dates and applicability before reusing evidence. These links are partial and do not establish equivalence.</p>${join(c.overlaps, (t) => `<p>${e(t.authority)} · ${e(t.title)} · ${e(t.group)}<br>${join(t.routes, (r) => link("../../" + (p.baseline === "moderate" && !p.include_privacy ? "" : "../") + r + "/#" + t.group.split(".")[0], { host: "Contractor", agency: "Agency", cloud: "Multi-cloud" }[r]) + " ")}</p>`)}</details>` : ""}
 ${k === "select" ? `<label hidden class="decision">Scope review for ${e(c.label)} <select data-decision="${id}"><option value="">Open</option><option value="local">Proposed local implementation</option><option value="exception">Change needs approval</option><option value="revisit">Needs more information</option></select></label>` : ""}
 <ol class="work-list">${join(c.work[k], (item) => task(item, c, data, id))}</ol>${origin}</div></details>`;
}

function controls(k, p, data) {
  const ids = Object.keys(p.links);
  const rows = ids.map((id) => data.controls[id]);
  const families = [...new Set(rows.map((r) => r.family))];
  const tags = [
    ...new Set(
      rows.flatMap((c) => c.overlaps.flatMap((o) => [o.group, o.source])),
    ),
  ].sort();
  const options = (a) => join(a, (t) => `<option>${e(t)}</option>`);
  return `<section class="control-list" id="controls"><h2>Control activities</h2>
 <p>${p.controls} controls and enhancements in catalog order. The number on each row counts its ${{ select: "selection tasks", implement: "implementation tasks", assess: "assessment objectives", monitor: "monitoring tasks" }[k]}.</p>
 <div class="filters" hidden>
 <label>Find a control<input type="search" placeholder="AC-2(1) or account management"></label>
 <label>Family<select id="family"><option value="">All families</option>${options(families)}</select></label>
 <label>Evidence overlap<select id="overlap"><option value="">All controls</option>${options(tags)}</select></label>
 <button type="button">Clear filters</button></div>
 <p class="result-count" role="status"></p>
 ${join(ids, (id) => controlRow(id, k, p, data))}
 </section>`;
}
function phasePage(k, p, data, actions, bundle) {
  const i = keys.indexOf(k),
    [title, intro, owner, example, output] = phases[k];
  const { system, per_control, total } = p.phases[k];
  const before = [],
    after = [];
  for (const item of p.checkpoints[k]) {
    const last = [
      "tailor.process.review",
      "assessment.execute.followup",
      "monitor.continuous.change",
      "cycle.review.review",
      "cycle.review.decision",
    ].includes(item.id);
    (last ? after : before).push(checkpoint(item, actions, bundle));
  }
  const checkpoints = (a, title) =>
    a.length
      ? `<section class="checkpoints"><h2>${title}</h2>${a.join("")}</section>`
      : "";
  return `<section class="dark phase-intro"><div class="wrap">
 <a href="../">← RMF overview</a>
 <div class="split"><div><p class="eyebrow">Phase ${num(i + 1)} of 07 · ${profile(p)}</p>
 <h1>${cap(k)}</h1><p class="hero__lead">${intro}</p></div>
 <div class="scope-sum"><div><strong>${n(total)}</strong><span>activities</span></div><p>${system ? system + " system checkpoints" : ""}${system && per_control ? " + " : ""}${per_control ? n(per_control) + " control tasks" : ""}</p>
 ${per_control ? '<a href="#controls">Find a control ↓</a>' : ""}</div></div></div></section>
 <nav class="phase-nav wrap" aria-label="RMF phases">${join(keys, (q, j) => `<a href="../${q}/"${k === q ? ' aria-current="page"' : ""}>${num(j + 1)} ${cap(q)}</a>`)}</nav>
 <div class="wrap plan-intro split"><div><h2>${title}</h2><p>${example}</p><p class="hint">This example uses one standalone workstation. Treat references to networks, providers or other systems as scope questions. Record the basis for any change.</p></div>
 <div><h4>Suggested lead</h4><p>${owner}</p><h4>What to keep</h4><p>${output}</p></div></div>
 <div class="wrap plan-work">
 <div class="progress-line" hidden><div><strong data-progress role="status"></strong><p>Review marks stay in this tab for this example and profile. Keep decisions and evidence in approved records. Review does not grant approval.</p></div><button type="button">Reset phase</button></div>
 ${checkpoints(before, per_control ? "Before reviewing controls" : "System checkpoints")}
 ${per_control ? controls(k, p, data) : ""}
 ${checkpoints(after, "After reviewing controls")}
 <div class="phase-end">${i ? link("../" + keys[i - 1] + "/", "← " + cap(keys[i - 1])) : link("../", "← Overview")}
 ${i < 6 ? link("../" + keys[i + 1] + "/", "Next · " + cap(keys[i + 1]) + " →") : link("../prepare/", "Revisit Prepare →")}</div></div>`;
}
export async function renderRMF(bundle, actions) {
  const raw = await readFile("data/routes/rmf.json");
  assert.equal(
    createHash("sha256").update(raw).digest("hex"),
    "3f10f1401daf64672ccc62d5f22556709595259fd1c1c365f433b41a893336ad",
  );
  const data = JSON.parse(raw);
  assert.equal(data.version, actions.version);
  assert.equal(data.route_version, bundle.catalog.version);
  assert.equal(data.generation, actions.generation);
  const pages = {};
  for (const [name, p] of Object.entries(data.plans)) {
    assert.deepEqual(Object.keys(p.phases), keys);
    assert.equal(Object.keys(p.links).length, p.controls);
    const folder = "rmf/" + dir(name);
    for (const k of ["", ...keys]) {
      const path = folder + (k ? k + "/" : "");
      const heading = k ? "RMF · " + cap(k) : "Risk Management Framework";
      const root = "../".repeat((k ? 1 : 0) + (dir(name) ? 1 : 0)) || "./";
      const html =
        settings(p, k, root) +
        (k ? phasePage(k, p, data, actions, bundle) : overview(p));
      pages[path] = page(
        bundle.catalog,
        path.slice(0, -1),
        heading + " · " + profile(p),
        k
          ? phases[k][1]
          : "Explore seven RMF phases for a standalone system. Compare Low, Moderate and High with optional Privacy controls.",
        `<div class="rmf" data-plan="${name}" data-version="${data.version}" data-phase="${k}">${html}</div>`,
        sources(data, p, bundle),
      );
    }
  }
  return pages;
}
