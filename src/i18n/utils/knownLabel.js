/** Translate a known static label; unknown values (live data) stay unchanged. */
export const knownLabel = (t, prefix, value) => {
  if (value == null || value === "") return value;
  const key = `${prefix}.${value}`;
  const text = t(key);
  return text === key ? value : text;
};
