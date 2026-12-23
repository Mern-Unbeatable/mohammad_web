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

const APP_PREFIXES = [
  "/login",
  "/join",
  "/forgot-password",
  "/reset-password",
  "/contact-support",
  "/feed",
  "/search",
  "/contacts",
  "/marketplace",
  "/surplus",
  "/recruitment",
  "/blogs",
  "/notifications",
  "/subscription",
  "/settings",
  "/profile",
  "/dashboard",
  "/messages",
  "/chat",
  "/admin",
  "/supplier",
];

const POST_DETAIL = /^\/(?:(?:en|fr|nl)\/)?general-posts\/[^/]+$/;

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

const spaShell = () =>
  existingFile(path.join(dist, "shell.html")) || path.join(dist, "index.html");

const homepage = () =>
  existingFile(path.join(dist, "prerender", "index.html")) ||
  existingFile(path.join(dist, "index.html")) ||
  spaShell();

/** Known client routes that have no pre-rendered HTML file. */
export function isSpaPath(pathname = "/") {
  const pathName = (String(pathname).split("?")[0] || "/").replace(/\/+$/, "") || "/";
  if (POST_DETAIL.test(pathName)) return true;
  if (pathName === "/general" || pathName.startsWith("/general/")) return true;
  return APP_PREFIXES.some((prefix) => pathName === prefix || pathName.startsWith(`${prefix}/`));
}

export function resolveDistRequest(urlPath) {
  const pathname = decodeURIComponent(String(urlPath || "/").split("?")[0]) || "/";
  if (pathname === "/" || pathname === "") return { file: homepage(), status: 200 };

  const direct = safeJoin(pathname);
  const found = existingFile(direct) || existingFile(`${direct}.html`);
  if (found) return { file: found, status: 200 };

  if (path.extname(pathname)) return { file: null, status: 404 };
  if (isSpaPath(pathname)) return { file: spaShell(), status: 200 };
  return { file: spaShell(), status: 404 };
}

const isMain =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  const server = http.createServer((req, res) => {
    const { file, status } = resolveDistRequest(req.url || "/");
    if (!file) {
      res.writeHead(status);
      res.end("Not found");
      return;
    }
    fs.readFile(file, (error, data) => {
      if (error) {
        res.writeHead(500);
        res.end("Server error");
        return;
      }
      res.writeHead(status, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
      res.end(data);
    });
  });

  server.listen(port, () => {
    console.log(`Serving ${dist} on http://localhost:${port}`);
  });
}
