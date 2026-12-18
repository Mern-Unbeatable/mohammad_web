import { useContext } from "react";
import { I18nContext } from "../context";

/** `{ locale, locales, dateLocale, setLocale }` for the active UI language. */
export const useLocale = () => useContext(I18nContext);

export default useLocale;
