import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer, loadEnv } from "vite";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const env = { ...loadEnv("production", root, ""), ...process.env };

const writeHtml = (routePath, html) => {
  const relative = routePath === "/" ? path.join("prerender", "index.html") : path.join(routePath.replace(/^\//, ""), "index.html");
  const file = path.join(dist, relative);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
};

const assetMap = () => {
  const manifestPath = path.join(dist, ".vite", "manifest.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const map = new Map();
  for (const [key, entry] of Object.entries(manifest)) {
    if (entry?.file) map.set(`/${key}`, `/${entry.file}`);
  }
  return map;
};

/** SSR renders source asset URLs. Point them at the hashed production files. */
const rewriteAssets = (html, map) =>
  html.replace(/\/src\/assets\/[^"'?\s]+/g, (url) => map.get(url) || url);

/** Motion starts sections at opacity 0. Keep the pre-rendered copy visible without JavaScript. */
const revealMotion = (html) => html.replace(/opacity:\s*0(?=[;"])/g, "opacity:1");

async function fetchPublicPosts() {
  const api = env.VITE_API_BASE_URL || env.SEO_API_BASE_URL;
  if (!api) return [];
  try {
    const response = await fetch(`${api.replace(/\/$/, "")}/general?page=1&pageSize=8`);
    if (!response.ok) return [];
    const payload = await response.json();
    const rows = payload?.data?.data || payload?.data || payload?.items || [];
    return (Array.isArray(rows) ? rows : [])
      .map((post) => post?.id)
      .filter(Boolean)
      .map((id) => `/general-posts/${id}`);
  } catch {
    return [];
  }
}

const server = await createServer({
  root,
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});

try {
  const rawTemplate = fs.readFileSync(path.join(dist, "index.html"), "utf8");
  const template = rawTemplate.replace(/\s*<meta name="google-site-verification"[^>]*>/g, "");
  const assets = assetMap();
  const { prerenderTargets, renderPublicHtml } = await server.ssrLoadModule("/src/seo/prerender.jsx");
  const { renderRobots } = await server.ssrLoadModule("/src/seo/robots.js");
  const { renderSitemap } = await server.ssrLoadModule("/src/seo/sitemap.js");

  for (const target of prerenderTargets()) {
    const html = revealMotion(rewriteAssets(renderPublicHtml(template, target, env), assets));
    if (html.includes("/src/assets/")) {
      throw new Error(`Pre-render left a source asset URL on ${target.filePath}`);
    }
    writeHtml(target.filePath, html);
  }

  // App routes fall back to this shell. Keep it generic so `/login` and `/feed`
  // do not inherit the homepage title, canonical, or body. `/` is served from prerender/.
  const verification = String(env.VITE_GOOGLE_SITE_VERIFICATION || "").trim();
  const shell = verification
    ? template.replace(
        "</head>",
        `    <meta name="google-site-verification" content="${verification.replace(/"/g, "&quot;")}" />\n  </head>`,
      )
    : template;
  fs.writeFileSync(path.join(dist, "index.html"), shell);

  const extraPaths = await fetchPublicPosts();
  fs.writeFileSync(path.join(dist, "robots.txt"), renderRobots(env));
  fs.writeFileSync(path.join(dist, "sitemap.xml"), renderSitemap({ env, extraPaths }));
  console.log(`Pre-rendered ${prerenderTargets().length} public pages; sitemap posts: ${extraPaths.length}`);
} finally {
  await server.close();
}
