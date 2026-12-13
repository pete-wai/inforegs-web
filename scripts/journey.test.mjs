import { test } from "node:test";
import assert from "node:assert/strict";
import bundle from "../data/routes/snapshot.json" with { type: "json" };
import {
  initial,
  choose,
  advance,
  open,
  addItem,
  interrupt,
  keyOf,
} from "../web/journey.js";
import { excerpt } from "./render.mjs";

function scenario(route, id) {
  const { steps } = bundle.maps[route];
  const state = initial();
  open(state, id);
  const select = (answer) => choose(state, steps, answer);
  const confirm = () => advance(state, steps);
  function finish(answer) {
    select(answer);
    if (state.records[keyOf(state.current)]?.pending) confirm();
  }
  return { state, select, confirm, finish };
}

test("same destination does not merge yes, no, hold or blocked work", () => {
  for (const answer of ["yes", "no"]) {
    const { state, select, confirm } = scenario("agency", "release");
    select("unknown");
    assert.throws(confirm, /still open/);
    select(answer);
    assert.equal(state.current.id, "release");
    assert.deepEqual(state.records.release, { answer, pending: true });
    confirm();
    assert.equal(state.records.release.outcome, answer);
    assert.equal(state.current.id, "publication");
  }
  const { state, select } = scenario("agency", "release");
  select("blocked");
  assert.equal(state.current.id, "minimize");
});

test("rights inherit coverage and need review after a changed decision", () => {
  const { state, finish } = scenario("agency", "sorn");
  finish("yes");
  assert.equal(state.current.id, "rights");
  finish("done");
  open(state, "sorn");
  finish("no");
  assert.equal(state.current.id, "matching");
  assert.equal(state.records.rights.review, true);
  open(state, "rights");
  assert.throws(() => finish("done"), /inherited/);
});

test("contractor conflict returns to the original model", () => {
  const { state, select } = scenario("host", "facility");
  select("blocked");
  assert.equal(state.current.id, "model");
  assert.match(state.message, /before award/);
});

test("scope and coverage stay separate for each offering", () => {
  const { state, finish, select } = scenario("cloud", "services");
  addItem(state);
  finish("in_scope");
  select("coverage_missing");
  assert.equal(state.current.id, "sponsorship");
  open(state, "services", 1);
  finish("in_scope");
  finish("coverage_verified");
  assert.deepEqual(state.current, { id: "sponsorship", item: 2 });
  assert.equal(state.records["reuse/1"].outcome, "coverage_verified");
  assert.equal(state.records["reuse/2"].outcome, "coverage_missing");
  finish("yes");
  assert.equal(state.current.id, "reuse");
  select("coverage_missing");
  finish("no");
  assert.equal(state.current.id, "services");
  finish("excluded");
  assert.equal(state.current.id, "solicit");
});

test("incident interrupts and resumes the exact dependency, including pending work", () => {
  const { state, select, confirm, finish } = scenario("cloud", "tenant");
  addItem(state);
  select("done");
  interrupt(state);
  select("unknown");
  assert.match(state.message, /investigate/);
  assert.throws(confirm, /still open/);
  finish("yes");
  assert.deepEqual(state.current, { id: "tenant", item: 2 });
  confirm();
  assert.deepEqual(state.current, { id: "tenant", item: 1 });
  finish("done");
  assert.equal(state.current.id, "crypto");
});

test("walk every route from concept through launch, monitoring, change and closure", () => {
  for (const route of ["agency", "host", "cloud"]) {
    const { state, finish } = scenario(route, "mission");
    const { steps } = bundle.maps[route];
    const next = () => {
      const { transitions } = steps[state.current.id];
      finish(
        ["done", "no", "in_scope", "coverage_verified"].find(
          (k) => k in transitions,
        ),
      );
    };
    for (let i = 0; i < 60 && state.current.id !== "cycle"; i++) next();
    assert.equal(state.current.id, "cycle");
    const path = state.history.map((h) => h.id);
    assert.ok(path.includes("launch") && path.includes("evaluate"));
    assert.equal(
      path[path.indexOf("authorize") + 1],
      route === "cloud" ? "notify" : "launch",
    );
    finish("continue");
    assert.equal(state.current.id, "monitor");
    for (let i = 0; i < 10 && state.current.id !== "cycle"; i++) next();
    finish("change");
    assert.equal(state.current.id, "inventory");
    open(state, "cycle");
    finish("retire");
    if (route !== "agency") {
      assert.equal(state.current.id, "transfer");
      next();
    }
    assert.equal(state.current.id, "close");
    next();
    assert.equal(state.current, null);
  }
});

test("passage highlights use Unicode offsets, exact text and a pinned edition", () => {
  const citation = { document_id: "original", start: 2, end: 6, match: "test" };
  const passage = { document_id: "original", start: 0, text: "😀 test" };
  assert.match(excerpt(citation, passage), /<mark>test<\/mark>/);
  assert.equal(excerpt(citation, { ...passage, document_id: "new" }), "");
  assert.equal(excerpt(citation, { ...passage, text: "😀 fail" }), "");
});

test("every saved outcome reaches its own destination or instruction", () => {
  for (const [route, { steps }] of Object.entries(bundle.maps)) {
    for (const step of Object.values(steps)) {
      for (const [answer, target] of Object.entries(step.transitions)) {
        const { state, finish } = scenario(route, step.id);
        if (step.inherited_from) {
          state.records[step.inherited_from] = {
            outcome: "yes",
            confirmed: true,
          };
        }
        if (answer === "repeat") {
          finish(answer);
          assert.equal(state.current.id, target);
          assert.equal(state.current.item, 2);
          continue;
        }
        finish(answer);
        const special = {
          $hold: step.id,
          $investigate: step.id,
          $resume: "evaluate",
          $end: null,
        };
        const expected = target in special ? special[target] : target;
        assert.equal(
          state.current?.id ?? null,
          expected,
          [route, step.id, answer].join("/"),
        );
      }
    }
  }
});
