import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import bundle from "../data/routes/snapshot.json" with { type: "json" };
import actions from "../data/routes/subactions.json" with { type: "json" };

const home = await readFile("dist/index.html", "utf8");
// Cross-check the rendered tree traversal with the independent per-step
// counts from the pinned archive. The totals include the parent activities.
for (const [id, map] of Object.entries(bundle.maps)) {
  test(
    id + " diagram reconciles by phase and depth with archive counts",
    async () => {
      const html = await readFile("dist/" + id + "/index.html", "utf8");
      const phases = map.outline.stages.map((stage) =>
        stage.steps.reduce(
          (sum, k) => sum + 1 + actions.steps[k].counts.all,
          0,
        ),
      );
      const keys = Object.keys(map.steps);
      const levels = [
        keys.length,
        ...[1, 2, 3].map((depth) =>
          keys.reduce(
            (sum, k) => sum + (actions.steps[k].counts["level_" + depth] ?? 0),
            0,
          ),
        ),
      ];
      const sum = (ns) => ns.reduce((a, b) => a + b, 0);
      const total = sum(phases);
      assert.equal(sum(levels), total);
      const section = html.match(
        /<figure class="scope-diagram"[\s\S]*?<\/figure>/,
      )[0];
      assert.equal(section.match(/class="scope-plate"/g).length, phases.length);
      const counts = (pattern) =>
        [...section.matchAll(pattern)].map((m) =>
          Number(m[1].replaceAll(",", "")),
        );
      assert.deepEqual(
        counts(/class="phase-count".*?<strong>([\d,]+)<\/strong>/g),
        phases,
      );
      assert.deepEqual(
        counts(/class="level-count".*?<strong>([\d,]+)<\/strong>/g),
        levels,
      );
      const formatted = total.toLocaleString("en-US");
      assert.ok(
        html.includes(
          "<strong>" + keys.length + "</strong> <span>main activities</span>",
        ),
      );
      assert.ok(html.includes(formatted + " entries including substeps"));
      assert.ok(home.includes(formatted + " entries with substeps"));
      const catalog = actions.nodes.filter(
        (n) => n.kind === "control_activity",
      ).length;
      assert.ok(
        html.includes(
          catalog.toLocaleString("en-US") +
            " Moderate controls and enhancements",
        ),
      );
    },
  );
}
