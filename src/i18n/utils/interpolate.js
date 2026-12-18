const PLACEHOLDER = /\{\{\s*(\w+)\s*\}\}/g;

/** Replaces `{{name}}` placeholders; unknown names are left as-is so gaps stay visible. */
export function interpolate(template, vars) {
  if (!vars || typeof template !== "string") return template;
  return template.replace(PLACEHOLDER, (match, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) && vars[name] != null
      ? String(vars[name])
      : match,
  );
}
