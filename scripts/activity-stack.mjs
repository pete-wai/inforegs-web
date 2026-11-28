// Render each reviewed activity with its selected, source-linked evidence.
export function activityStack(activities, { escape, short, urlFor }) {
  const anchoredSources = new Set();
  const rows = activities.map((activity, index) => {
    const docs = [...new Set(activity.steps.map((step) => step.doc))];
    const anchors = docs.filter((doc) => {
      if (anchoredSources.has(doc)) return false;
      anchoredSources.add(doc);
      return true;
    }).map((doc) => `<span class="stack-source-anchor" id="stack-source-${escape(doc)}" aria-hidden="true"></span>`).join("");
    const evidence = activity.steps.map((step) => `<li class="stack-evidence-item"><div class="stack-citation"><span class="stack-kind stack-kind-${escape(step.kind.toLowerCase())}">${escape(step.kind)}</span><a href="${escape(urlFor(step, ""))}">${escape(short(step))}</a><span class="stack-locator">${escape(step.locator)}</span></div><p class="stack-relation">${escape(step.relation)}</p><blockquote>${escape(step.quote)}</blockquote></li>`).join("");
    return `<article class="stack-activity" id="requirement-${escape(activity.id)}" data-stack-activity="${escape(docs.join(" "))}">${anchors}<div class="stack-brief"><p class="stack-number">${String(index + 1).padStart(2, "0")} <span>Activity</span></p><h3><a href="activities/${escape(activity.id)}/">${escape(activity.title)} <span aria-hidden="true">↗</span></a></h3><p class="stack-action">${escape(activity.action)}</p><dl class="stack-facts"><div><dt>Responsible</dt><dd>${escape(activity.actor)}</dd></div><div><dt>When</dt><dd>${escape(activity.when)}</dd></div><div><dt>Scope</dt><dd>${escape(activity.scope)}</dd></div></dl></div><div class="stack-support"><h4>Cited passages <span>${activity.steps.length}</span></h4><ul>${evidence}</ul></div></article>`;
  }).join("");
  return `<section class="activity-stack" id="requirement-register" aria-labelledby="register-title"><div class="wrap"><div class="stack-heading"><div><p class="eyebrow">Activity register</p><h2 id="register-title">Requirements and sources</h2></div><p>Read the action, who it applies to, and the passages supporting it. Sources grouped here may address the same activity without creating a sequence of legal authority.</p></div><div class="stack-rows">${rows}</div></div></section>`;
}
