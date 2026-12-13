import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import actions from "../data/routes/subactions.json" with { type: "json" };
import bundle from "../data/routes/snapshot.json" with { type: "json" };
import {
  indexNodes,
  detailPart,
  part,
  startReview,
  follow,
  options,
  back,
  reviewedCount,
} from "../web/subactions.js";
import {
  initial,
  open,
  choose,
  advance,
  interrupt,
  keyOf,
} from "../web/journey.js";

const tree = indexNodes(actions.nodes);
const review = (id) => startReview(actions.steps[id].sets[0]);
const answer = (run, choice) => follow(tree, run, choice);

test("every route offers the mapped groups in sequence and ships every nested check", async () => {
  const files = new Map();
  for (const [route, map] of Object.entries(bundle.maps)) {
    const html = await readFile("dist/" + route + "/index.html", "utf8");
    const data = JSON.parse(
      html.match(
        /<script id="route-data" type="application\/json">(.*?)<\/script>/,
      )[1],
    );
    assert.equal(data.actionVersion, actions.version);
    const ids = [...html.matchAll(/data-node="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(
      ids,
      Object.keys(map.steps).flatMap((id) => actions.steps[id].sets),
    );
    for (const [id, step] of Object.entries(map.steps)) {
      assert.deepEqual(data.steps[id].sets, actions.steps[id].sets);
      assert.equal(data.steps[id].uri, step.uri);
    }
  }
  for (const node of actions.nodes) {
    const key = part(node);
    if (!files.has(key)) {
      const file = JSON.parse(
        await readFile(
          "dist/subactivities/" + actions.version + "/" + key + ".json",
          "utf8",
        ),
      );
      files.set(key, { ...file, ...indexNodes(file.nodes) });
    }
    const file = files.get(key);
    assert.deepEqual(file.byId.get(node.id), node);
    assert.equal(
      file.sources[node.origin.source].url,
      actions.sources[node.origin.source].url,
    );
    if (node.origin.file) assert.ok(file.inputs[node.origin.file].url);
  }
});

test("all mapped outcomes are navigable and an open question cannot be completed implicitly", () => {
  const reached = new Set();
  const buckets = Map.groupBy(actions.nodes, part);
  const trees = new Map();
  const queue = Object.values(actions.steps).map((step) => [
    step.sets[0],
    false,
  ]);
  while (queue.length) {
    const [id, after] = queue.pop();
    const key = id + (after ? ":after" : "");
    if (reached.has(key)) continue;
    reached.add(key);
    const bucket = detailPart(id);
    if (!trees.has(bucket)) {
      const files = new Set([id.split(".")[0], bucket]);
      if (bucket.startsWith("catalog")) files.add("catalog");
      trees.set(
        bucket,
        indexNodes([...files].flatMap((key) => buckets.get(key))),
      );
    }
    const loaded = trees.get(bucket);
    const node = loaded.byId.get(id);
    assert.ok(node, id);
    assert.deepEqual(
      loaded.children.get(id)?.map((n) => n.id),
      tree.children.get(id)?.map((n) => n.id),
      id,
    );
    for (const value of options(node, after)) {
      const run = { ...startReview(id), after };
      follow(loaded, run, value);
      if (["unknown", "blocked"].includes(value)) {
        assert.equal(run.hold, value);
        assert.equal(run.trail.length, 0);
        assert.equal(run.id, id);
      } else {
        if (!run.stop) queue.push([run.id, run.after]);
        back(run);
        assert.deepEqual(run, { ...startReview(id), after });
      }
    }
  }
  for (const node of actions.nodes) assert.ok(reached.has(node.id), node.id);
});

function until(run, target, decision = "no") {
  const ids = [];
  while (!run.stop && run.id !== target) {
    assert.ok(ids.length < actions.nodes.length + 2);
    ids.push(run.id);
    const node = tree.byId.get(run.id);
    answer(run, node.transitions.yes ? decision : options(node, run.after)[0]);
  }
  assert.equal(run.id, target);
  return ids;
}

test("PIA screens both triggers before the combined decision and skips unneeded work", () => {
  const run = review("pia");
  const seen = until(run, "pia.scope.exceptions.2");
  assert.ok(
    seen.includes("pia.trigger.technology") &&
      seen.includes("pia.trigger.collection"),
  );
  assert.ok(!seen.includes("pia.trigger.technology.1"));
  answer(run, "done");
  assert.equal(run.id, "pia.scope");
  assert.equal(run.after, true);
  assert.throws(() => answer(run, "enter"));
  answer(run, "unknown");
  assert.equal(run.hold, "unknown");
  answer(run, "out_of_scope");
  assert.equal(run.stop, "$return_step");
  back(run);
  answer(run, "required");
  assert.equal(run.id, "pia.contents");
  assert.equal(tree.children.get(run.id).length, 7);
});

test("contractor conflict and differing impact send work back for reassessment", () => {
  const run = review("facility");
  until(run, "facility.nocloud.conflict");
  answer(run, "yes");
  answer(run, "done");
  answer(run, "done");
  assert.equal(run.stop, "$rescope");
  const tailor = review("tailor");
  until(tailor, "tailor.baseline.level");
  answer(tailor, "no");
  assert.equal(tailor.stop, "$recategorize");
});

test("each control is a single master activity and unknown work stays open", () => {
  const run = startReview("tailor.catalog");
  answer(run, "enter");
  assert.equal(reviewedCount(run), 0);
  const controls = tree.children.get("tailor.catalog");
  assert.equal(controls.length, 287);
  for (const node of controls) {
    assert.equal(run.id, node.id);
    assert.ok(node.control_id && !tree.children.has(node.id));
    answer(run, "blocked");
    assert.equal(run.id, node.id);
    answer(run, "done");
  }
  assert.equal(run.stop, "$return_step");
  assert.equal(reviewedCount(run), 287);
  back(run);
  assert.equal(run.id, controls.at(-1).id);
});

test("reviews persist independently for offerings and resume after interruption without granting completion", () => {
  const state = initial(),
    steps = bundle.maps.cloud.steps;
  open(state, "services");
  choose(state, steps, "in_scope");
  const key = keyOf(state.current);
  state.reviews = { [key]: review("services") };
  const run = state.reviews[key];
  answer(run, "enter");
  answer(run, "blocked");
  assert.throws(() => advance(state, steps), /still open/);
  choose(state, steps, "repeat");
  assert.equal(state.reviews[keyOf(state.current)], undefined);
  open(state, "services", 1);
  interrupt(state);
  choose(state, steps, "yes");
  advance(state, steps);
  assert.equal(keyOf(state.current), key);
  assert.equal(state.reviews[key].hold, "blocked");
  while (!run.stop) answer(run, options(tree.byId.get(run.id), run.after)[0]);
  assert.equal(state.records[key].pending, true);
  advance(state, steps);
  assert.equal(state.current.id, "reuse");
  assert.ok(state.history.at(-1).reviewed > 0);
  assert.equal(state.reviews[key], undefined);
});
