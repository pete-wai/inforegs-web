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
      const targetHtml = pages.get(target);
      if (
        !targetHtml ||
        ![...targetHtml.matchAll(/\bid=["']([^"']+)["']/g)].some(
          (m) => unescape(m[1]) === id,
        )
      )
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
