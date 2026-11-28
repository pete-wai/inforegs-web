import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("dist");
const base = "/inforegs-web/";
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
};
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/" || url.pathname === "/inforegs-web") {
      res.writeHead(302, { Location: base });
      return res.end();
    }
    if (!url.pathname.startsWith(base)) throw Error("Unknown path");
    const rel = decodeURIComponent(url.pathname.slice(base.length));
    const file = path.resolve(
      root,
      rel.endsWith("/") || !rel ? rel + "index.html" : rel,
    );
    if (!file.startsWith(root + path.sep)) throw Error("Invalid path");
    const body = await readFile(file);
    res.writeHead(200, {
      "Content-Type": types[path.extname(file)] || "application/octet-stream",
    });
    res.end(body);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Page not found");
  }
});
server.listen(Number(process.env.PORT || 4183), "127.0.0.1", () =>
  console.log("Preview: http://127.0.0.1:" + server.address().port + base),
);
