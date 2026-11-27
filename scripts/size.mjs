import { execFileSync } from "node:child_process";
import { lstat, readdir } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const limits = { repository: 1_500_000_000, dist: 900_000_000 };

async function sizeOf(file) {
  try {
    const stat = await lstat(file);
    if (!stat.isDirectory()) return stat.size;
    const children = await readdir(file);
    return (
      await Promise.all(children.map((child) => sizeOf(path.join(file, child))))
    ).reduce((a, b) => a + b, 0);
  } catch (error) {
    if (error.code === "ENOENT") return 0;
    throw error;
  }
}

let tracked;
try {
  tracked = execFileSync("git", ["ls-files", "-z"], {
    cwd: root,
    encoding: "utf8",
  })
    .split("\0")
    .filter(Boolean);
} catch {
  throw new Error("Size check requires a Git checkout.");
}
const [gitSize, trackedSizes, distSize] = await Promise.all([
  sizeOf(path.join(root, ".git")),
  Promise.all(tracked.map((file) => sizeOf(path.join(root, file)))),
  sizeOf(path.join(root, "dist")),
]);
const repositorySize = gitSize + trackedSizes.reduce((a, b) => a + b, 0);
for (const [label, actual, limit] of [
  ["full checkout", repositorySize, limits.repository],
  ["dist", distSize, limits.dist],
]) {
  console.log(
    `${label}: ${(actual / 1e6).toFixed(2)} MB / ${(limit / 1e6).toFixed(0)} MB`,
  );
  if (actual > limit) process.exitCode = 1;
}
