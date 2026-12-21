import { DEFAULT_LOCALE, LOCALE_STORAGE_KEY, isSupportedLocale } from "../config";

const getStorage = () => {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
};

/** Saved locale, or null when nothing valid is stored. */
export function readStoredLocale() {
  const storage = getStorage();
  if (!storage) return null;
  try {
    const value = storage.getItem(LOCALE_STORAGE_KEY);
    return isSupportedLocale(value) ? value : null;
  } catch {
    return null;
  }
}

export function writeStoredLocale(locale) {
  const storage = getStorage();
  if (!storage || !isSupportedLocale(locale)) return;
  try {
    storage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Private mode / quota: the choice still applies for this page view.
  }
}

/** First supported language from the browser, e.g. "nl-BE" → "nl". */
export function detectBrowserLocale() {
  if (typeof navigator === "undefined") return null;
  const candidates = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const tag of candidates) {
    const base = String(tag || "").toLowerCase().split("-")[0];
    if (isSupportedLocale(base)) return base;
  }
  return null;
}

/** Language segment on a public URL, e.g. `/fr/pricing` → `fr`. */
export function localeFromPathname(pathname = "/") {
  const first = String(pathname || "/").split("/").filter(Boolean)[0];
  return isSupportedLocale(first) ? first : null;
}

/**
 * A language URL wins so crawlers and shared links keep that language.
 * Otherwise a saved preference wins; browser language is only a first-visit hint.
 */
export function resolveInitialLocale() {
  const pathLocale =
    typeof window !== "undefined" ? localeFromPathname(window.location?.pathname) : null;
  if (pathLocale) return pathLocale;
  return readStoredLocale() ?? detectBrowserLocale() ?? DEFAULT_LOCALE;
}
