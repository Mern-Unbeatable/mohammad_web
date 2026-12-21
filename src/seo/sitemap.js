import { LOCALES } from "../i18n/config.js";
import { SEO_PAGES } from "./catalog.js";
import { withLocale } from "./paths.js";
import { absoluteUrl } from "./site.js";

const escapeXml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const urlEntry = (loc, alternates) => {
  const links = alternates
    .map(
      (item) =>
        `    <xhtml:link rel="alternate" hreflang="${escapeXml(item.hreflang)}" href="${escapeXml(item.href)}" />`,
    )
    .join("\n");
  return `  <url>\n    <loc>${escapeXml(loc)}</loc>\n${links}\n  </url>`;
};

/** Static public pages, plus optional public post paths such as `/general-posts/:id`. */
export function renderSitemap({ env = process.env, extraPaths = [] } = {}) {
  const paths = [...SEO_PAGES.map((page) => page.path), ...extraPaths];
  const urls = [];

  for (const path of paths) {
    const alternates = [
      ...LOCALES.map((locale) => ({
        hreflang: locale,
        href: absoluteUrl(withLocale(locale, path), env),
      })),
      { hreflang: "x-default", href: absoluteUrl(withLocale("en", path), env) },
    ];
    for (const locale of LOCALES) {
      urls.push(urlEntry(absoluteUrl(withLocale(locale, path), env), alternates));
    }
  }

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`;
}
