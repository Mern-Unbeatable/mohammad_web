/** Supported UI locales, in selector display order. English is the source language. */
export const LOCALES = Object.freeze(["en", "fr", "nl"]);

export const DEFAULT_LOCALE = "en";

export const LOCALE_STORAGE_KEY = "labunity.locale";

/**
 * Per-locale metadata. `dateLocale` is the BCP 47 tag for Intl formatting
 * (Belgian variants for FR / NL); `htmlLang` goes on <html lang>.
 */
export const LOCALE_META = Object.freeze({
  en: { label: "English", htmlLang: "en", dateLocale: "en-GB" },
  fr: { label: "Français", htmlLang: "fr", dateLocale: "fr-BE" },
  nl: { label: "Nederlands", htmlLang: "nl", dateLocale: "nl-BE" },
});

export const isSupportedLocale = (value) => LOCALES.includes(value);
