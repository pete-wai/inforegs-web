import { hatch, routeModel } from "./illustration.mjs";

const count = (n) => n.toLocaleString("en-US");
const levelNames = [
  "Main activities",
  "Sub-activity groups",
  "Tasks and controls",
  "Detailed checks",
];

// Walk the actual hierarchy. A branch to another node is not a second copy of it.
export function scopeFor(map, actions) {
  const levels = levelNames.map(() => 0);
  let catalog = 0;
  function visit(id, level) {
    if (level >= levels.length)
      throw new Error("Unmapped activity level: " + id);
    levels[level]++;
    if (actions.byId.get(id)?.control_id) catalog++;
    let total = 1;
    for (const child of actions.children.get(id) ?? [])
      total += visit(child.id, level + 1);
    return total;
  }
  const phases = map.outline.stages.map((stage) => ({
    name: stage.name,
    total: stage.steps.reduce((sum, key) => sum + visit(key, 0), 0),
  }));
  const total = levels.reduce((sum, n) => sum + n, 0);
  return {
    phases,
    levels,
    main: levels[0],
    substeps: total - levels[0],
    total,
    catalog,
  };
}

// Orthographic projection of a square plate. Separate viewBoxes let the plates
// stay centered on their labels even when a long phase name wraps.
const project = ([x, y, z = 0]) => [135 + x - y, (x + y) / 2 - z - 7].join(",");
const edge = 60;
const face = (points, attrs = "") =>
  `<polygon points="${points.map(project).join(" ")}" ${attrs}/>`;
const top = (r) => [
  [-r, -r],
  [r, -r],
  [r, r],
  [-r, r],
];
const grid = Array.from({ length: 9 }, (_, i) => {
  const x = -48 + i * 12;
  return `M${project([x, -edge])}L${project([x, edge])}M${project([-edge, x])}L${project([edge, x])}`;
}).join("");

function plate(route, i) {
  const [, right, front, left] = top(edge);
  const down = ([x, y]) => [x, y, -14];
  const pins = [
    [-51, 51],
    [51, 51],
    [51, -51],
  ];
  return `<svg class="scope-plate" viewBox="0 -10 300 20" fill="none" stroke="currentColor" stroke-linejoin="round" aria-hidden="true">
    ${i === 0 ? `<defs>${hatch}</defs>` : ""}
    <g class="deck">
      ${face([left, front, down(front), down(left)], 'fill="var(--edge)"')}
      ${face([front, right, down(right), down(front)], 'fill="var(--shade)"')}
      ${face(top(edge), 'fill="var(--surface)"')}
      ${face(top(53), 'stroke-opacity=".55"')}
      <path d="${grid}" opacity=".19"/>
      <path d="M15 -4l120 60 120-60M15 4l120 60 120-60" opacity=".6"/>
      <path d="M31 8l24 12m119 23 49-24" stroke-width="2.5"/>
      ${[0, 1, 2].map((n) => `<circle cx="${110 + n * 6}" cy="${47 + n * 3}" r="1.5" fill="currentColor"/>`).join("")}
      ${pins.map(([x, y]) => `<ellipse cx="${135 + x - y}" cy="${(x + y) / 2 - 7}" rx="3" ry="1.6" fill="#153929"/>`).join("")}
      ${i === 0 ? routeModel(route) : ""}
    </g>
    <path d="M255 0H299" stroke-dasharray="3 3"/>
    <circle cx="255" cy="0" r="3.5" fill="currentColor" stroke="#102d22"/>
  </svg>`;
}

export function scopeSummary(scope, sources) {
  return `<div class="scope-sum">
    <div><strong>${count(scope.main)}</strong> <span>main activities</span></div>
    <p>${count(scope.total)} entries including substeps · <a href="#rules">${sources} sources</a></p>
  </div>
  <details class="count-guide"><summary>How we count</summary>
  <p class="scope-note">The diagram counts the ${scope.main} main activities and ${count(scope.substeps)} nested entries. Those include group headings, alternative paths and <a href="#tailor">${count(scope.catalog)} Moderate controls and enhancements</a>. Only some apply to a given system.</p>
  <p class="scope-note">Gold marks the largest count. Even a single decision, like <a href="#authorize">permission to operate</a>, can stop a launch. The separate <a href="../rmf/">Risk Management Framework example</a> breaks controls into smaller tasks.</p></details>`;
}

export function scopeDiagram(route, scope) {
  const largestPhase = Math.max(...scope.phases.map((p) => p.total));
  const largestLevel = Math.max(...scope.levels);
  return `<figure class="scope-diagram" aria-label="Activity counts including substeps" data-enter-media>
    <div class="scope-tools"><span>Largest count</span><fieldset>
      <legend class="sr">Group activity counts</legend>
      <label><input type="radio" name="scope" value="phase" checked>By phase</label>
      <label><input type="radio" name="scope" value="level">By depth</label>
    </fieldset></div>
    <div class="scope-rows">
    ${scope.phases
      .map(
        (
          p,
          i,
        ) => `<div class="scope-row ${i >= scope.levels.length ? "phase-only" : ""} ${p.total === largestPhase ? "most-phase" : ""} ${scope.levels[i] === largestLevel ? "most-level" : ""}" style="--order:${scope.phases.length - i}">
      ${plate(route, i)}
      <a class="phase-count" href="#phase-${i + 1}"><span class="mono">0${i + 1}</span><span>${p.name}</span><strong>${count(p.total)}</strong></a>
      ${i < scope.levels.length ? `<div class="level-count"><span class="mono">${i === 0 ? "Top" : "L" + i}</span><span>${levelNames[i]}</span><strong>${count(scope.levels[i])}</strong></div>` : ""}
    </div>`,
      )
      .join("")}
    </div>
  </figure>`;
}
