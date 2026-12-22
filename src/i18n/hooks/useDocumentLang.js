import { useEffect } from "react";
import { useLocation } from "react-router";
import { isPublicPath, localeFromPath } from "@/seo/paths";
import { DEFAULT_LOCALE, LOCALE_META } from "../config";
import { useLocale } from "./useLocale";

/**
 * Puts the active locale on <html lang> while a translated shell is mounted.
 * Untranslated (English-only) shells must keep `lang="en"`, so unmount restores it.
 * Unprefixed public URLs stay English so the tag matches the pre-rendered HTML.
 */
export const useDocumentLang = () => {
  const { locale } = useLocale();
  const { pathname } = useLocation();

  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    const htmlLocale = isPublicPath(pathname) ? localeFromPath(pathname) || DEFAULT_LOCALE : locale;
    document.documentElement.lang = LOCALE_META[htmlLocale].htmlLang;
    return () => {
      document.documentElement.lang = LOCALE_META[DEFAULT_LOCALE].htmlLang;
    };
  }, [locale, pathname]);
};

export default useDocumentLang;
