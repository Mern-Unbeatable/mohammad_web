import { createContext } from "react";
import { DEFAULT_LOCALE, LOCALES, LOCALE_META } from "./config";

/**
 * Default value lets components render English without a provider
 * (isolated tests, SSR helpers); the app root mounts `I18nProvider`.
 */
export const I18nContext = createContext({
  locale: DEFAULT_LOCALE,
  locales: LOCALES,
  dateLocale: LOCALE_META[DEFAULT_LOCALE].dateLocale,
  setLocale: () => {},
});
