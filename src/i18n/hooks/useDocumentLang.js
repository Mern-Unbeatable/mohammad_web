import { useEffect } from "react";
import { DEFAULT_LOCALE, LOCALE_META } from "../config";
import { useLocale } from "./useLocale";

/**
 * Puts the active locale on <html lang> while a translated shell is mounted.
 * Untranslated (English-only) shells must keep `lang="en"`, so unmount restores it.
 */
export const useDocumentLang = () => {
  const { locale } = useLocale();

  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    document.documentElement.lang = LOCALE_META[locale].htmlLang;
    return () => {
      document.documentElement.lang = LOCALE_META[DEFAULT_LOCALE].htmlLang;
    };
  }, [locale]);
};

export default useDocumentLang;
