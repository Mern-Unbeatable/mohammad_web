import { useCallback, useEffect, useMemo, useState } from "react";
import { LOCALES, LOCALE_META, LOCALE_STORAGE_KEY, isSupportedLocale } from "./config";
import { I18nContext } from "./context";
import { resolveInitialLocale, writeStoredLocale } from "./utils/storage";

/** Owns the active UI locale: persistence and cross-tab sync. */
const I18nProvider = ({ children, initialLocale }) => {
  const [locale, setLocaleState] = useState(() =>
    isSupportedLocale(initialLocale) ? initialLocale : resolveInitialLocale(),
  );

  const setLocale = useCallback((next) => {
    if (!isSupportedLocale(next)) return;
    writeStoredLocale(next);
    setLocaleState(next);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const onStorage = (event) => {
      if (event.key === LOCALE_STORAGE_KEY && isSupportedLocale(event.newValue)) {
        setLocaleState(event.newValue);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const value = useMemo(
    () => ({
      locale,
      locales: LOCALES,
      dateLocale: LOCALE_META[locale].dateLocale,
      setLocale,
    }),
    [locale, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export default I18nProvider;
