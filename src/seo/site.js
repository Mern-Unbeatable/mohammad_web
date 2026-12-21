/** Production origin used for canonical, hreflang, Open Graph and sitemap URLs. */
export const DEFAULT_SITE_URL = "https://labunity.be";

/** Existing Lab Unity brand mark, used as the default social preview image. */
export const DEFAULT_OG_IMAGE_PATH = "/logo.png";

const trimSlash = (value) => String(value || "").replace(/\/+$/, "");

/** Absolute site origin. Build scripts pass `process.env`; the app reads Vite env. */
export function siteOrigin(env = import.meta.env) {
  return trimSlash(env?.VITE_SITE_URL || DEFAULT_SITE_URL) || DEFAULT_SITE_URL;
}

export function absoluteUrl(path, env = import.meta.env) {
  const origin = siteOrigin(env);
  if (!path || path === "/") return `${origin}/`;
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}

export function googleSiteVerification(env = import.meta.env) {
  const value = env?.VITE_GOOGLE_SITE_VERIFICATION;
  return typeof value === "string" && value.trim() ? value.trim() : "";
}
