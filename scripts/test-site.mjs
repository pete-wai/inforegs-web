import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("dist");
async function walk(dir) {
  return (
    await Promise.all(
      (await readdir(dir, { withFileTypes: true })).map(async (entry) => {
        const file = path.join(dir, entry.name);
        return entry.isDirectory() ? walk(file) : [file];
      }),
    )
  ).flat();
}
const files = await walk(root);
const pages = new Map();
for (const file of files.filter((f) => f.endsWith(".html")))
  pages.set(file, await readFile(file, "utf8"));
const errors = [];
let checked = 0;
const unescape = (s) =>
  s
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
const { catalog, maps } = JSON.parse(
  await readFile("data/routes/snapshot.json", "utf8"),
);
const homepage = pages.get(path.join(root, "index.html"));
for (const { route_id: id, step_count } of catalog.routes) {
  if (!homepage.includes(`href="${id}/"`))
    errors.push("Route missing from selector: " + id);
  const html = pages.get(path.join(root, id, "index.html"));
  const articles = [
    ...html.matchAll(/<article [^>]* id="([^"]+)">([\s\S]*?)<\/article>/g),
  ];
  const map = maps[id];
  const embedded = JSON.parse(
    html.match(
      /<script id="route-data" type="application\/json">(.*?)<\/script>/,
    )[1],
  );
  if (
    articles.length !== step_count ||
    embedded.version !== catalog.version ||
    embedded.id !== id
  )
    errors.push("Missing activities or incorrect edition: " + id);
  for (const [index, [, key, body]] of articles.entries()) {
    const step = map.steps[key];
    const text = unescape(body);
    if (
      step.position !== index + 1 ||
      step.uri !== embedded.steps[key].uri ||
      JSON.stringify(step.transitions) !==
        JSON.stringify(embedded.steps[key].transitions)
    )
      errors.push("Incorrect position, URI or transitions: " + id + "/" + key);
    for (const value of [
      step.title,
      step.action,
      step.owner,
      step.evidence,
      ...step.refs.map((k) => map.sources[k].url),
    ]) {
      if (!text.includes(value))
        errors.push("Missing content in " + id + "/" + key + ": " + value);
    }
    const highlights = [...text.matchAll(/<mark>(.*?)<\/mark>/g)].map(
      (match) => match[1],
    );
    if (
      step.citations.some(
        (c) => !highlights.includes(c.match.replace(/\s+/g, " ")),
      )
    )
      errors.push("Check passage for " + id + "/" + key);
    if (
      key === "pia" &&
      !(
        text.includes("Privacy Threshold Assessment") &&
        text.indexOf("Privacy Threshold Assessment") <
          text.indexOf("Privacy Impact Assessment")
      )
    )
      errors.push("Missing threshold check before impact assessment: " + id);
  }
}
const anchors = new Map(
  [...pages].map(([file, html]) => [
    file,
    new Set(
      [...html.matchAll(/\sid=["']([^"']+)["']/g)].map((m) => unescape(m[1])),
    ),
  ]),
);
for (const [file, html] of pages) {
  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((m) =>
    unescape(m[1]),
  );
  if (new Set(ids).size !== ids.length)
    errors.push(`${path.relative(root, file)}: duplicate id`);
  for (const match of html.matchAll(/\b(?:href|src)=["']([^"']+)["']/g)) {
    const link = unescape(match[1]);
    if (/^(?:[a-z][\w+.-]*:|\/\/)/i.test(link)) continue;
    let url;
    try {
      url = new URL(
        link,
        `https://local.test/${path.relative(root, file).replaceAll(path.sep, "/")}`,
      );
    } catch {
      errors.push(`${file}: invalid URL ${link}`);
      continue;
    }
    let target = path.resolve(root, `.${decodeURIComponent(url.pathname)}`);
    if (!target.startsWith(root + path.sep) && target !== root) {
      errors.push(`${file}: link escapes dist: ${link}`);
      continue;
    }
    try {
      if ((await stat(target)).isDirectory())
        target = path.join(target, "index.html");
      await stat(target);
    } catch {
      errors.push(`${path.relative(root, file)}: missing ${link}`);
      continue;
    }
    if (url.hash) {
      const id = decodeURIComponent(url.hash.slice(1));
      if (!anchors.get(target)?.has(id))
        errors.push(`${path.relative(root, file)}: missing fragment ${link}`);
    }
    checked++;
  }
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else
  console.log(
    `Checked ${checked} local links and assets across ${pages.size} pages.`,
  );
