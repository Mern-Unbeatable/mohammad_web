import { dictionaries } from "../locales";
import { lookup } from "./translate";

/** Translate a known static label; unknown values (live data) stay unchanged. */
export const knownLabel = (t, prefix, value) => {
  if (value == null || value === "") return value;
  const key = `${prefix}.${value}`;
  if (typeof lookup(dictionaries.en, key) !== "string") return value;
  return t(key);
};
