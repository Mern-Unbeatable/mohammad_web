import { useCallback } from "react";
import { translate } from "../utils/translate";
import { useLocale } from "./useLocale";

/** `t(key, vars?)` bound to the active locale; see `translate` for fallback rules. */
export const useT = () => {
  const { locale } = useLocale();
  return useCallback((key, vars) => translate(locale, key, vars), [locale]);
};

export default useT;
