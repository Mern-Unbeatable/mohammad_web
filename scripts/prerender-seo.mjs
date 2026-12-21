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

async function fetchPublicPosts(collectPublicPosts) {
  const api = env.SEO_API_BASE_URL || env.VITE_API_BASE_URL;
  if (!api) {
    console.warn("No SEO_API_BASE_URL or VITE_API_BASE_URL; sitemap will omit public posts.");
    return [];
  }
  try {
    return await collectPublicPosts(api);
  } catch (error) {
    console.warn(`Public post catalog unavailable: ${error.message}`);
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
  const { prerenderTargets, postPrerenderTargets, renderPublicHtml } = await server.ssrLoadModule("/src/seo/prerender.jsx");
  const { collectPublicPosts, postPath } = await server.ssrLoadModule("/src/seo/posts.js");
  const { renderRobots } = await server.ssrLoadModule("/src/seo/robots.js");
  const { renderSitemap } = await server.ssrLoadModule("/src/seo/sitemap.js");
  const posts = await fetchPublicPosts(collectPublicPosts);

  for (const target of [...prerenderTargets(), ...postPrerenderTargets(posts)]) {
    const html = revealMotion(rewriteAssets(renderPublicHtml(template, target, env, posts), assets));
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

  const extraPaths = posts.map((post) => postPath(post.id));
  fs.writeFileSync(path.join(dist, "robots.txt"), renderRobots(env));
  fs.writeFileSync(path.join(dist, "sitemap.xml"), renderSitemap({ env, extraPaths }));
  console.log(
    `Pre-rendered ${prerenderTargets().length} public pages and ${extraPaths.length} posts; sitemap posts: ${extraPaths.length}`,
  );
} finally {
  await server.close();
}
