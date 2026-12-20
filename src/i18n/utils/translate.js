import { DEFAULT_LOCALE } from "../config";
import { dictionaries } from "../locales";
import { interpolate } from "./interpolate";

const reported = new Set();

const isDev = () => {
  try {
    return Boolean(import.meta.env?.DEV);
  } catch {
    return false;
  }
};

function reportMissing(locale, key) {
  const id = `${locale}:${key}`;
  if (reported.has(id) || !isDev()) return;
  reported.add(id);
  console.warn(
    locale === DEFAULT_LOCALE
      ? `[i18n] Missing English source key "${key}"`
      : `[i18n] Missing "${locale}" translation for "${key}" (using English)`,
  );
}

/** Value at a dot path ("auth.login.title") or undefined. */
export function lookup(tree, key) {
  return String(key)
    .split(".")
    .reduce((node, part) => (node == null ? undefined : node[part]), tree);
}

const isTranslatable = (value) =>
  typeof value === "string" ||
  (Array.isArray(value) && value.every((item) => typeof item === "string"));

const applyVars = (value, vars) =>
  Array.isArray(value) ? value.map((item) => interpolate(item, vars)) : interpolate(value, vars);

/**
 * Translate `key` for `locale`. Values are strings, or string lists for
 * ordered copy (bullets, checklists). Missing locale keys fall back to
 * English; a missing English key returns the key itself so it shows up in
 * the UI and is reported in development.
 */
export function translate(locale, key, vars) {
  const own = lookup(dictionaries[locale], key);
  if (isTranslatable(own)) return applyVars(own, vars);

  const fallback = lookup(dictionaries[DEFAULT_LOCALE], key);
  if (isTranslatable(fallback)) {
    if (locale !== DEFAULT_LOCALE) reportMissing(locale, key);
    return applyVars(fallback, vars);
  }

  reportMissing(DEFAULT_LOCALE, key);
  return key;
}

/** Test helper: forget which keys were already reported. */
export const __resetMissingReports = () => reported.clear();
