import { renderRMF } from "./rmf.mjs";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { models, phases, notes, labels } from "./editorial.mjs";
import { loadActions, writeActions } from "./subactions.mjs";
import { render } from "./render.mjs";

const raw = await readFile("data/routes/snapshot.json");
const bundle = JSON.parse(raw);
const passages = JSON.parse(await readFile("data/routes/passages.json"));
const { catalog, maps } = bundle;
assert.equal(catalog.schema, 1);
assert.equal(
  catalog.version,
  "2f932ac475f85eeffae7644d70c7931de309df1d26753603ed6a03fc0549f988",
);
assert.equal(
  createHash("sha256").update(raw).digest("hex"),
  "9205d13c69b09d2a2012c42afe08028b432833c80ff815c5818970b2b48ba2eb",
  "Review the export before changing editions",
);

const ids = new Set();
for (const {
  route_id: id,
  step_count,
  sources: count,
  uri,
} of catalog.routes) {
  const { outline, steps, sources } = maps[id];
  assert.equal(outline.route_id, id);
  assert.equal(outline.version, catalog.version);
  assert.equal(outline.stages.length, phases.length);
  assert.equal(Object.keys(steps).length, step_count);
  assert.equal(Object.keys(sources).length, count);
  assert.deepEqual(
    outline.steps.map((s) => s.id),
    Object.keys(steps),
  );
  assert.deepEqual(
    outline.stages.flatMap((s) => s.steps),
    Object.keys(steps),
  );
  for (const key of models[id].highlights) assert.ok(steps[key]);
  for (const [i, step] of Object.values(steps).entries()) {
    ids.add(step.id);
    const note = notes[step.id];
    assert.ok(
      note && labels[note.kind] && step.refs.includes(note.basis),
      step.id,
    );
    assert.equal(step.uri, `${uri}/steps/${step.id}`);
    assert.equal(step.position, i + 1);
    assert.deepEqual(step.transitions, outline.steps[i].transitions);
    for (const target of Object.values(step.transitions))
      assert.ok(steps[target] || outline.conventions[target]);
    for (const key of step.refs)
      assert.ok(sources[key].steps.includes(step.id));
    for (const citation of step.citations) {
      assert.equal(sources[citation.source].document_id, citation.document_id);
      assert.ok(step.refs.includes(citation.source));
    }
  }
  for (const source of Object.values(sources)) {
    assert.equal(new URL(source.url).protocol, "https:");
    for (const key of source.steps)
      assert.ok(steps[key].refs.includes(source.key));
  }
}
assert.equal(ids.size, Object.keys(notes).length);
const actions = await loadActions(bundle);
const pages = {
  ...render(bundle, passages, actions),
  ...(await renderRMF(bundle, actions)),
};
await rm("dist", { recursive: true, force: true });
await mkdir("dist");
await writeActions(actions);
for (const name of [
  "fonts",
  "icon.svg",
  "share.jpg",
  "style.css",
  "kit/motion",
  "kit/LICENSE",
  "guide.js",
  "rmf.js",
  "subactions.js",
  "subactivity-ui.js",
  "journey.js",
]) {
  await cp(`web/${name}`, `dist/${name}`, { recursive: true });
}
// Keep the route loader and its imports on the same edition as the catalog.
const hash = createHash("sha256");
const scripts = [
  "guide.js",
  "subactivity-ui.js",
  "subactions.js",
  "journey.js",
  "rmf.js",
];
for (const name of ["style.css", ...scripts])
  hash.update(await readFile("dist/" + name));
const version = hash.digest("hex").slice(0, 12);
for (const name of ["guide.js", "subactivity-ui.js"]) {
  const source = await readFile("web/" + name, "utf8");
  await writeFile(
    "dist/" + name,
    source.replaceAll(/from "(\.\/[^"]+\.js)"/g, `from "$1?v=${version}"`),
  );
}
for (const [route, html] of Object.entries(pages)) {
  await mkdir(`dist/${route}`, { recursive: true });
  await writeFile(
    `dist/${route}index.html`,
    html.replaceAll(/(style\.css|guide\.js|rmf\.js)"/g, `$1?v=${version}"`),
  );
}
console.log(
  `Built ${catalog.routes.length} routes from ${ids.size} decisions reviewed ${catalog.reviewed}.`,
);
