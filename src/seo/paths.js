import { LOCALES, isSupportedLocale } from "../i18n/config.js";

/** Public paths that have a language-specific URL. Auth and dashboard paths stay unprefixed. */
export const PUBLIC_PATHS = Object.freeze([
  "/",
  "/about",
  "/pricing",
  "/contact",
  "/terms",
  "/privacy",
  "/general-posts",
]);

const PUBLIC_PREFIXES = PUBLIC_PATHS.filter((path) => path !== "/");

export function localeFromPath(pathname = "/") {
  const first = String(pathname).split("/").filter(Boolean)[0];
  return isSupportedLocale(first) ? first : null;
}

/** Path without a leading language segment. `/fr/pricing` → `/pricing`. */
export function stripLocale(pathname = "/") {
  const locale = localeFromPath(pathname);
  if (!locale) return pathname || "/";
  const rest = String(pathname).slice(locale.length + 1);
  return rest ? (rest.startsWith("/") ? rest : `/${rest}`) : "/";
}

export function isPublicPath(pathname = "/") {
  const path = stripLocale(pathname).split("#")[0].split("?")[0] || "/";
  if (path === "/") return true;
  return PUBLIC_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

/** Language URL for a public path. English home is `/en`, pricing is `/en/pricing`. */
export function withLocale(locale, pathname = "/") {
  const path = stripLocale(pathname).split("#")[0].split("?")[0] || "/";
  if (!isSupportedLocale(locale)) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/**
 * Keep public links inside the current language URL.
 * Unprefixed pages keep their existing hrefs so current routes stay unchanged.
 */
export function localizeTo(pathname, to) {
  if (!to || typeof to !== "string") return to;
  if (/^(https?:|mailto:|tel:)/i.test(to)) return to;
  const locale = localeFromPath(pathname);
  if (!locale) return to;

  const hashIndex = to.indexOf("#");
  const hash = hashIndex >= 0 ? to.slice(hashIndex) : "";
  const rawPath = hashIndex >= 0 ? to.slice(0, hashIndex) : to;
  const path = rawPath || "/";
  if (!isPublicPath(path)) return to;
  return `${withLocale(locale, path)}${hash}`;
}

export function languageAlternates(pathname = "/") {
  const path = stripLocale(pathname);
  return LOCALES.map((locale) => ({ locale, path: withLocale(locale, path) }));
}
