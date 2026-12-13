import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import bundle from "../data/routes/snapshot.json" with { type: "json" };
import { titles, routeExamples } from "./editorial.mjs";
import { escape } from "./render.mjs";

const html = (path) => readFile("dist/" + path + "index.html", "utf8");
test("the permit story links each decision to its actual authority and separates launch", async () => {
  const home = await html("");
  const example = home.split('id="example"')[1].split("</section>")[0];
  const rows = example.split("<li>").slice(1);
  const agency = bundle.maps.agency;
  assert.equal(rows.length, 5);
  for (const [i, [id, key]] of [
    ["pia", "gov"],
    ["pra", "5:1320"],
    ["release", "5-552a"],
    ["assessment", "assess"],
    ["authorize", "a130"],
  ].entries()) {
    const source = agency.sources[key];
    assert.ok(agency.steps[id].refs.includes(key));
    assert.ok(rows[i].includes('href="agency/#' + id + '"'));
    assert.ok(
      rows[i].includes(
        'href="' +
          escape(source.url) +
          '">' +
          source.authority +
          " · " +
          escape(source.label),
      ),
    );
  }
  assert.ok(rows.at(-1).includes('href="agency/#launch"'));
});
test("each question has an example in its phase and a complete source index", async () => {
  for (const [id, map] of Object.entries(bundle.maps)) {
    const page = await html(id + "/");
    const guide = page.split('id="rules"')[1].split("</section>")[0];
    for (const source of Object.values(map.sources))
      assert.ok(guide.includes('href="' + escape(source.url) + '"'));
    assert.equal(routeExamples[id].length, map.outline.stages.length);
    for (const [index, phase] of map.outline.stages.entries()) {
      assert.ok(page.includes(routeExamples[id][index]));
      for (const key of phase.steps) {
        assert.match(titles[key], /\?$/);
        const article = page
          .split('tabindex="-1" id="' + key + '">')[1]
          .split("</article>")[0];
        assert.ok(article.includes("<h3>" + escape(titles[key]) + "</h3>"));
        assert.match(
          article,
          /class="support"[\s\S]*class="next"[\s\S]*class="further"/,
        );
      }
    }
  }
});
test("account example preserves the RMF sequence and links to AC-2 across plans", async () => {
  for (const path of [
    "",
    "low/",
    "high/",
    "low-privacy/",
    "moderate-privacy/",
    "high-privacy/",
  ]) {
    const example = (await html("rmf/" + path))
      .split('id="accounts"')[1]
      .split("</section>")[0];
    for (const [n, k] of [
      ["03", "select"],
      ["04", "implement"],
      ["05", "assess"],
      ["07", "monitor"],
    ]) {
      assert.ok(
        example.includes(
          'class="mono">' +
            n +
            "</span><div><h3>" +
            k[0].toUpperCase() +
            k.slice(1) +
            "</h3>",
        ),
      );
      assert.ok(example.includes('href="' + k + '/#ac-2"'));
    }
  }
});
