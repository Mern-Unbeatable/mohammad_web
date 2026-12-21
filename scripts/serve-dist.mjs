import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "dist");
const port = Number(process.env.PORT || 4173);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".woff2": "font/woff2",
  ".map": "application/json; charset=utf-8",
};

const safeJoin = (urlPath) => {
  const decoded = decodeURIComponent(urlPath.split("?")[0]);
  const resolved = path.normalize(path.join(dist, decoded));
  return resolved.startsWith(dist) ? resolved : null;
};

const existingFile = (candidate) => {
  if (!candidate || !fs.existsSync(candidate)) return null;
  const stat = fs.statSync(candidate);
  if (stat.isFile()) return candidate;
  const index = path.join(candidate, "index.html");
  return fs.existsSync(index) ? index : null;
};

const resolveFile = (urlPath) => {
  const pathname = decodeURIComponent(String(urlPath || "/").split("?")[0]) || "/";
  if (pathname === "/" || pathname === "") {
    return existingFile(path.join(dist, "prerender", "index.html")) || path.join(dist, "index.html");
  }
  const direct = safeJoin(pathname);
  return existingFile(direct) || existingFile(`${direct}.html`) || path.join(dist, "index.html");
};

const server = http.createServer((req, res) => {
  const file = resolveFile(req.url || "/");
  fs.readFile(file, (error, data) => {
    if (error) {
      res.writeHead(500);
      res.end("Server error");
      return;
    }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
    res.end(data);
  });
});

server.listen(port, () => {
  console.log(`Serving ${dist} on http://localhost:${port}`);
});
