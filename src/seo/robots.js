import { absoluteUrl } from "./site.js";

const PRIVATE_PREFIXES = [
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
  "/general$",
  "/general/",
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

/** robots.txt body. Public marketing pages stay crawlable; app areas do not. */
export function renderRobots(env = process.env) {
  const lines = [
    "User-agent: *",
    "Allow: /",
    ...PRIVATE_PREFIXES.map((path) => `Disallow: ${path}`),
    "",
    `Sitemap: ${absoluteUrl("/sitemap.xml", env)}`,
    "",
  ];
  return lines.join("\n");
}
