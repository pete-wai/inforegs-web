import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import data from "../data/routes/rmf.json" with { type: "json" };
import actions from "../data/routes/subactions.json" with { type: "json" };

test("master control rows join to the Moderate plan without copying phase work", () => {
  const p = data.plans.moderate;
  const rows = actions.nodes.filter((x) => x.control_id);
  assert.deepEqual(
    rows.map((r) => r.control_id),
    Object.keys(p.links),
  );
  for (const r of rows) {
    assert.equal(
      p.links[r.control_id],
      "inforegs://actions/" + data.version + "/" + r.id,
    );
    for (const [k, list] of Object.entries(data.controls[r.control_id].work))
      assert.equal(list.length, r.phase_counts[k]);
  }
});
const totals = {
  low: [149, 2567],
  "low-privacy": [205, 3329],
  moderate: [287, 3874],
  "moderate-privacy": [340, 4583],
  high: [370, 4596],
  "high-privacy": [423, 5305],
};
for (const [name, [count, total]] of Object.entries(totals))
  test(
    name + " exposes every phase, shared checkpoint and control task once",
    async () => {
      const p = data.plans[name];
      const folder = "dist/rmf/" + (name === "moderate" ? "" : name + "/");
      const ids = Object.keys(p.links);
      assert.equal(ids.length, count);
      for (const [id, c] of Object.entries(data.controls)) {
        const security = c.profiles.includes(p.baseline);
        assert.equal(
          ids.includes(id),
          security || (p.include_privacy && c.profiles.includes("privacy")),
        );
        if (ids.includes(id)) assert.equal(Boolean(p.links[id]), security);
      }
      const home = await readFile(folder + "index.html", "utf8");
      assert.ok(
        home.includes("<strong>" + total.toLocaleString("en-US") + "</strong>"),
      );
      assert.equal(home.match(/class="phase-tray /g).length, 7);
      let all = 0;
      for (const [phase, stats] of Object.entries(p.phases)) {
        const body = await readFile(folder + phase + "/index.html", "utf8");
        assert.doesNotMatch(body, /undefined|\{\{ insert:|\[object Object\]/);
        const checks = p.checkpoints[phase];
        assert.equal(checks.length, stats.system);
        const expected = ids.flatMap(
          (id) => data.controls[id].work[phase] || [],
        );
        assert.equal(expected.length, stats.per_control);
        const labels = [...body.matchAll(/data-work="([^"]+)"/g)].map(
          (r) => r[1],
        );
        assert.deepEqual(
          labels.sort(),
          [...checks, ...expected].map((i) => i.id).sort(),
        );
        assert.equal(labels.length, stats.total);
        for (const row of checks) assert.ok(body.includes(row.uri));
        if (phase === "assess")
          assert.equal(
            body.match(/class="methods"><summary>Assessment methods/g).length,
            count,
          );
        all += stats.total;
      }
      assert.equal(all, total);
    },
  );
