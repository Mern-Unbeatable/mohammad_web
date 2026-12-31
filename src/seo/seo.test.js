import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { LOCALES } from "../i18n/config";
import { publicHead } from "./head";
import { languageAlternates, localeFromPath, localizeTo, stripLocale, withLocale } from "./paths";
import { renderRobots } from "./robots";
import { renderSitemap } from "./sitemap";
import { SEO_PAGES, seoText } from "./catalog";
import { resolveDistRequest } from "../../scripts/serve-dist.mjs";

const env = { VITE_SITE_URL: "https://labunity.be" };

describe("language URLs", () => {
  it("prefixes public paths and leaves existing unprefixed paths readable", () => {
    expect(withLocale("fr", "/pricing")).toBe("/fr/pricing");
    expect(withLocale("nl", "/")).toBe("/nl");
    expect(stripLocale("/fr/pricing")).toBe("/pricing");
    expect(stripLocale("/pricing")).toBe("/pricing");
    expect(localizeTo("/pricing", "/about")).toBe("/about");
    expect(localizeTo("/fr/pricing", "/about")).toBe("/fr/about");
    expect(localizeTo("/fr", "/#community")).toBe("/fr#community");
    expect(localizeTo("/fr/about", "/auth/register")).toBe("/auth/register");
  });

  it("keeps unprefixed public URLs on English metadata", () => {
    expect(localeFromPath("/general-posts")).toBeNull();
    expect(localeFromPath("/fr/general-posts")).toBe("fr");
    expect(publicHead({ locale: localeFromPath("/general-posts") || "en", path: "/general-posts", env }).canonical).toBe(
      "https://labunity.be/en/general-posts",
    );
  });
});

describe("public head", () => {
  it("gives each language a unique title, canonical and reciprocal hreflang", () => {
    const heads = LOCALES.map((locale) => publicHead({ locale, path: "/about", env }));
    const titles = heads.map((head) => head.title);
    expect(new Set(titles).size).toBe(3);
    for (const head of heads) {
      expect(head.canonical).toMatch(/^https:\/\/labunity\.be\/(en|fr|nl)\/about$/);
      expect(head.alternates.map((item) => item.hreflang).sort()).toEqual(["en", "fr", "nl"]);
      expect(head.xDefault).toBe("https://labunity.be/en/about");
      expect(head.image).toBe("https://labunity.be/logo.png");
    }
    expect(heads[1].lang).toBe("fr");
    expect(heads[1].description).toBe(seoText("fr", SEO_PAGES[1], "description"));
  });

  it("gives a public post a language canonical, article metadata and reciprocal hreflang", () => {
    const head = publicHead({
      locale: "fr",
      path: "/general-posts/post-1",
      title: "Lab network update",
      description: "Existing post summary",
      image: "https://cdn.example/post.jpg",
      type: "article",
      env,
    });
    expect(head.canonical).toBe("https://labunity.be/fr/general-posts/post-1");
    expect(head.title).toBe("Lab network update | Lab Unity");
    expect(head.description).toBe("Existing post summary");
    expect(head.type).toBe("article");
    expect(head.image).toBe("https://cdn.example/post.jpg");
    expect(head.alternates.map((item) => item.href)).toEqual([
      "https://labunity.be/en/general-posts/post-1",
      "https://labunity.be/fr/general-posts/post-1",
      "https://labunity.be/nl/general-posts/post-1",
    ]);
    expect(head.xDefault).toBe("https://labunity.be/en/general-posts/post-1");
  });

  it("uses existing home and contact copy", () => {
    expect(seoText("en", SEO_PAGES[0], "title")).toBe("The professional network for laboratories");
    expect(seoText("en", SEO_PAGES.find((page) => page.id === "contact"), "title")).toBe(
      "Get in touch with our team",
    );
  });
});

describe("robots and sitemap", () => {
  it("allows public pages and points at the sitemap", () => {
    const robots = renderRobots(env);
    expect(robots).toContain("Allow: /");
    expect(robots).toContain("Disallow: /auth");
    expect(robots).toContain("Disallow: /admin");
    expect(robots).toContain("Disallow: /general$");
    expect(robots).toContain("Sitemap: https://labunity.be/sitemap.xml");
    expect(robots).not.toContain("Disallow: /general-posts");
  });

  it("lists every public page in English, French and Dutch", () => {
    const xml = renderSitemap({ env, extraPaths: ["/general-posts/post-1"] });
    for (const page of SEO_PAGES) {
      for (const locale of LOCALES) {
        expect(xml).toContain(`<loc>https://labunity.be${withLocale(locale, page.path)}</loc>`);
      }
    }
    expect(xml).toContain("https://labunity.be/fr/general-posts/post-1");
    expect(xml).toContain('hreflang="x-default"');
    expect(languageAlternates("/about")).toHaveLength(3);
  });
});

describe("favicon", () => {
  it("serves logo-01 from stable public paths and the HTML head", () => {
    const logo = fs.readFileSync(path.resolve("src/assets/logo-01.png"));
    const png = fs.readFileSync(path.resolve("public/favicon.png"));
    const ico = fs.readFileSync(path.resolve("public/favicon.ico"));
    const html = fs.readFileSync(path.resolve("index.html"), "utf8");

    expect(png.equals(logo)).toBe(true);
    expect(ico.subarray(0, 4)).toEqual(Buffer.from([0, 0, 1, 0]));
    expect(ico.subarray(22).equals(logo)).toBe(true);
    expect(html).toContain('<link rel="icon" type="image/png" href="/favicon.png" />');
    expect(html).not.toMatch(/rel=["']icon["'][^>]*logo-01/);
  });
});

describe("agent discovery files", () => {
  it("publishes a Markdown llms.txt with an H1 and public links", () => {
    const text = fs.readFileSync(path.resolve("public/llms.txt"), "utf8");
    expect(text).toMatch(/^# .+/m);
    expect(text).toMatch(/\[[^\]]+\]\(https:\/\/labunity\.be\/[^)]+\)/);
    expect(text.length).toBeGreaterThanOrEqual(50);
    expect(text).not.toMatch(/\/auth\/|\/feed|\/dashboard|\/admin|\/supplier/);
  });

  it("returns 404 for a missing ARD manifest instead of the SPA shell", () => {
    expect(resolveDistRequest("/.well-known/ard.json")).toEqual({ file: null, status: 404 });
    expect(resolveDistRequest("/.well-known/ai-catalog.json")).toEqual({ file: null, status: 404 });
  });
});
