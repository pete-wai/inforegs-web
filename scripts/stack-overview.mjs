const kinds = ["Law", "Rule", "Directive", "Policy", "Standard", "Guidance"];

export function stackOverview(activities, escape) {
  const columns = activities.map(activity => {
    const layers = kinds.flatMap(kind =>
      activity.steps.filter(step => step.kind === kind).map(() =>
        `<span class="overview-block" data-kind="${kind}"></span>`
      )
    ).join("");
    const description = `${activity.title} · ${activity.steps.length} cited passage${activity.steps.length === 1 ? "" : "s"}`;
    return `<a href="#requirement-${escape(activity.id)}" data-overview-activity title="${escape(description)}" aria-label="${escape(description)}"><span aria-hidden="true" class="overview-column">${layers}</span></a>`;
  });
  const rails = [];
  const perRail = Math.ceil(columns.length / 3);
  for (let start = 0; start < columns.length; start += perRail) {
    rails.push(`<div class="overview-rail"><span class="overview-range" aria-hidden="true">${String(start + 1).padStart(2, "0")}–${Math.min(start + perRail, columns.length)}</span><div class="overview-bars">${columns.slice(start, start + perRail).join("")}</div></div>`);
  }
  return `<figure class="stack-overview"><figcaption>Authority by activity</figcaption><p>Each column is an activity. Each block is a cited passage.</p>${rails.join("")}<div class="overview-key">${kinds.map(k=>`<span><i data-kind="${k}"></i>${k}</span>`).join("")}</div><p class="overview-inspect" data-overview-label>Choose a column to read its requirements.</p></figure>`;
}

export function sourceLayers(docs) {
  const groups = [["Law","Laws"],["Policy","Policies"],["Rule","Rules"],["Directive","Directives"],["Standard","Standards"],["Guidance","Guidance"]];
  const tiles = groups.map(([kind, title]) => {
    const count = [...docs.values()].filter(source => source.kind === kind).length;
    return `<a href="#layer-${kind.toLowerCase()}" data-kind="${kind}"><span>${title}</span><span class="layer-blocks" aria-hidden="true">${"<i></i>".repeat(count)}</span><b>${count}</b></a>`;
  });
  return `<div class="layer-key" aria-label="Sources by type">${tiles.join("")}</div>`;
}
