import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { render } from "./render.mjs";

const root = process.cwd();
const dataDir = path.join(root, "data");
const dist = path.join(root, "dist");
const kinds = new Set([
  "Law",
  "Policy",
  "Standard",
  "Guidance",
  "Rule",
  "Directive",
]);
const required = (value, name) => {
  if (typeof value !== "string" || !value.trim())
    throw new Error(`${name} must be a nonempty string`);
};
const files = (await readdir(dataDir))
  .filter((name) => name.endsWith(".json"))
  .sort();
if (!files.length) throw new Error("No data/*.json files found");
const activities = [];
for (const file of files) {
  const data = JSON.parse(await readFile(path.join(dataDir, file), "utf8"));
  if (!Array.isArray(data)) throw new Error(`${file} must contain an array`);
  activities.push(...data);
}
const ids = new Set();
for (const activity of activities) {
  for (const field of ["id", "title", "action", "actor", "when", "scope"])
    required(
      activity[field],
      `activity ${activity.id ?? "(unknown)"}.${field}`,
    );
  if (ids.has(activity.id))
    throw new Error(`Duplicate activity id: ${activity.id}`);
  ids.add(activity.id);
  if (!Array.isArray(activity.steps) || !activity.steps.length)
    throw new Error(`${activity.id} must have at least one step`);
  for (const [index, step] of activity.steps.entries()) {
    const context = `${activity.id}.steps[${index}]`;
    for (const field of [
      "doc",
      "title",
      "issuer",
      "kind",
      "date",
      "locator",
      "url",
      "quote",
      "relation",
    ])
      required(step[field], `${context}.${field}`);
    if (!kinds.has(step.kind))
      throw new Error(`${context}.kind is invalid: ${step.kind}`);
    let url;
    try {
      url = new URL(step.url);
    } catch {
      throw new Error(`${context}.url is invalid`);
    }
    if (url.protocol !== "https:" || !/(^|\.)(gov|mil)$/.test(url.hostname))
      throw new Error(
        `${context}.url must be an official HTTPS .gov or .mil URL`,
      );
  }
}
if (!activities.length) throw new Error("No activities found");
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
await cp(path.join(root, "web"), dist, { recursive: true });
const json = JSON.stringify(
  activities.filter((activity) => activity.status !== "unverified"),
);
await writeFile(path.join(dist, "data.json"), `${json}\n`);

await render(dist, activities);
console.log(
  `Built ${activities.length} activities from ${files.length} data files.`,
);
