import { LOCALES, LOCALE_META } from "../i18n/config.js";
import { formatTitle, pageByPath, seoText } from "./catalog.js";
import { languageAlternates, stripLocale, withLocale } from "./paths.js";
import { DEFAULT_OG_IMAGE_PATH, absoluteUrl, googleSiteVerification } from "./site.js";

const OG_LOCALES = { en: "en_GB", fr: "fr_BE", nl: "nl_BE" };

const escapeAttr = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");

/** Head model for one public URL. `path` may be bare or language-prefixed. */
export function publicHead({
  locale,
  path,
  title,
  description,
  image,
  type = "website",
  noindex = false,
  env = import.meta.env,
}) {
  const bare = stripLocale(path);
  const page = pageByPath(bare);
  const resolvedTitle = formatTitle(title || (page ? seoText(locale, page, "title") : "Lab Unity"));
  const resolvedDescription = description || (page ? seoText(locale, page, "description") : "");
  const canonicalPath = withLocale(locale, bare);
  const canonical = absoluteUrl(canonicalPath, env);
  const imageUrl = image
    ? (/^https?:\/\//i.test(image) ? image : absoluteUrl(image, env))
    : absoluteUrl(DEFAULT_OG_IMAGE_PATH, env);

  return {
    lang: LOCALE_META[locale]?.htmlLang || "en",
    title: resolvedTitle,
    description: resolvedDescription,
    canonical,
    robots: noindex ? "noindex, nofollow" : "index, follow",
    image: imageUrl,
    type,
    ogLocale: OG_LOCALES[locale] || OG_LOCALES.en,
    alternates: languageAlternates(bare).map((item) => ({
      hreflang: LOCALE_META[item.locale].htmlLang,
      href: absoluteUrl(item.path, env),
    })),
    xDefault: absoluteUrl(withLocale("en", bare), env),
    verification: googleSiteVerification(env),
    locales: LOCALES,
  };
}

/** Serialize the head model into tags for pre-rendered HTML. */
export function renderHeadTags(head) {
  const tags = [
    `<title>${escapeAttr(head.title)}</title>`,
    `<meta name="description" content="${escapeAttr(head.description)}" />`,
    `<meta name="robots" content="${escapeAttr(head.robots)}" />`,
    `<link rel="canonical" href="${escapeAttr(head.canonical)}" />`,
    ...head.alternates.map(
      (item) => `<link rel="alternate" hreflang="${escapeAttr(item.hreflang)}" href="${escapeAttr(item.href)}" />`,
    ),
    `<link rel="alternate" hreflang="x-default" href="${escapeAttr(head.xDefault)}" />`,
    `<meta property="og:title" content="${escapeAttr(head.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(head.description)}" />`,
    `<meta property="og:type" content="${escapeAttr(head.type)}" />`,
    `<meta property="og:url" content="${escapeAttr(head.canonical)}" />`,
    `<meta property="og:locale" content="${escapeAttr(head.ogLocale)}" />`,
    `<meta property="og:image" content="${escapeAttr(head.image)}" />`,
    `<meta property="og:site_name" content="Lab Unity" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeAttr(head.title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(head.description)}" />`,
    `<meta name="twitter:image" content="${escapeAttr(head.image)}" />`,
  ];
  if (head.verification) {
    tags.push(`<meta name="google-site-verification" content="${escapeAttr(head.verification)}" />`);
  }
  return tags.join("\n    ");
}
