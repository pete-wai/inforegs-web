import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { indexNodes, part } from "../web/subactions.js";

export async function loadActions(bundle) {
  const bytes = await readFile("data/routes/subactions.json");
  assert.equal(
    createHash("sha256").update(bytes).digest("hex"),
    "c9ed9275797bad75617b5a884cc37508d23e16adbb088abf615cc1df5c045805",
  );
  const data = JSON.parse(bytes);
  assert.equal(data.route_version, bundle.catalog.version);
  assert.equal(data.reviewed, bundle.catalog.reviewed);
  const tree = indexNodes(data.nodes);
  assert.equal(tree.byId.size, data.nodes.length);
  for (const [route, map] of Object.entries(bundle.maps)) {
    assert.deepEqual(data.routes[route], Object.keys(map.steps));
    for (const step of data.routes[route])
      assert.deepEqual(
        tree.children.get(step).map((n) => n.id),
        data.steps[step].sets,
      );
  }
  const counts = {};
  for (const node of data.nodes) {
    const step = node.id.split(".")[0];
    counts[step] = (counts[step] || 0) + 1;
    assert.ok(data.steps[node.parent] || tree.byId.has(node.parent), node.id);
    const origin = node.origin;
    assert.equal(new URL(data.sources[origin.source].url).protocol, "https:");
    if (origin.file)
      assert.equal(new URL(data.inputs[origin.file].url).protocol, "https:");
    const first = tree.children.get(node.id)?.[0]?.id;
    assert.equal(
      first,
      node.transitions.enter || node.transitions.yes,
      node.id,
    );
    for (const dest of Object.values(node.transitions)) {
      assert.ok(
        [
          "$hold",
          "$return",
          "$return_step",
          "$recategorize",
          "$rescope",
        ].includes(dest) ||
          (dest.startsWith(step + ".") && tree.byId.has(dest)),
        node.id,
      );
    }
  }
  for (const [step, row] of Object.entries(data.steps))
    assert.equal(counts[step], row.counts.all);
  return { ...data, ...tree };
}

export async function writeActions(data) {
  const dir = "dist/subactivities/" + data.version;
  await mkdir(dir, { recursive: true });
  const files = {};
  for (const n of data.nodes) {
    const file = (files[part(n)] ??= { nodes: [], sources: {}, inputs: {} });
    file.nodes.push(n);
    const { source, file: input, also = [] } = n.origin;
    file.sources[source] = data.sources[source];
    for (const key of [input, ...also])
      if (key) file.inputs[key] = data.inputs[key];
  }
  for (const [key, file] of Object.entries(files))
    await writeFile(dir + "/" + key + ".json", JSON.stringify(file));
}
