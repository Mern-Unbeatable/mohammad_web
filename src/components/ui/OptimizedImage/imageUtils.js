/** True when a dimension is a positive finite number. */
export const isPositiveDimension = (value) =>
  typeof value === "number" && Number.isFinite(value) && value > 0;

/**
 * Warn in development when width or height is missing or invalid.
 * Production still renders the image so a bad call does not blank the UI.
 */
export const warnInvalidImageDimensions = (src, width, height) => {
  if (!import.meta.env.DEV) return;
  if (isPositiveDimension(width) && isPositiveDimension(height)) return;
  console.warn(
    `OptimizedImage requires positive numeric width and height. Received width=${String(width)} height=${String(height)} for ${src || "(missing src)"}.`,
  );
};

/** Priority images load eagerly at high fetch priority unless the caller overrides either value. */
export const resolveImageLoading = ({ priority = false, loading, fetchPriority } = {}) => ({
  loading: loading ?? (priority ? "eager" : "lazy"),
  fetchPriority: fetchPriority ?? (priority ? "high" : undefined),
});
