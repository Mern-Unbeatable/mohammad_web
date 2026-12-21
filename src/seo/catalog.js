import { dictionaries } from "../i18n/locales/index.js";
import { lookup, translate } from "../i18n/utils/translate.js";

/**
 * Public pages and the existing translation keys used for titles and descriptions.
 * A later `seo.<id>.title` / `seo.<id>.description` key overrides these without
 * changing page code. Home and contact reuse copy already shown on the page.
 */
export const SEO_PAGES = Object.freeze([
  {
    id: "home",
    path: "/",
    titleKey: "home.hero.badge",
    descriptionKey: "home.hero.body",
  },
  {
    id: "about",
    path: "/about",
    titleKey: "about.meta.title",
    descriptionKey: "about.meta.description",
  },
  {
    id: "pricing",
    path: "/pricing",
    titleKey: "pricing.meta.title",
    descriptionKey: "pricing.meta.description",
  },
  {
    id: "contact",
    path: "/contact",
    titleKey: "contact.hero.title",
    descriptionKey: "contact.hero.body",
  },
  {
    id: "terms",
    path: "/terms",
    titleKey: "legal.terms.metaTitle",
    descriptionKey: "legal.terms.metaDescription",
  },
  {
    id: "privacy",
    path: "/privacy",
    titleKey: "legal.privacy.metaTitle",
    descriptionKey: "legal.privacy.metaDescription",
  },
  {
    id: "general",
    path: "/general-posts",
    titleKey: "general.meta.title",
    descriptionKey: "general.meta.description",
  },
]);

const present = (locale, key) => {
  const value = translate(locale, key);
  return value && value !== key ? value : "";
};

const lookupSeo = (locale, key) => {
  const own = lookup(dictionaries[locale], key);
  if (typeof own === "string" && own) return own;
  const fallback = lookup(dictionaries.en, key);
  return typeof fallback === "string" && fallback ? fallback : "";
};

/** Dedicated SEO key when present, otherwise the page's existing copy. */
export function seoText(locale, page, field) {
  const dedicated = lookupSeo(locale, `seo.${page.id}.${field}`);
  if (dedicated) return dedicated;
  return present(locale, page[`${field}Key`]);
}

export function pageByPath(pathname) {
  const path = pathname === "" ? "/" : pathname;
  return SEO_PAGES.find((page) => page.path === path) || null;
}

export function formatTitle(title) {
  if (!title) return "Lab Unity";
  return title.includes("Lab Unity") ? title : `${title} | Lab Unity`;
}
