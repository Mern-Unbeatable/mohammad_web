import { forwardRef } from "react";
import {
  isPositiveDimension,
  resolveImageLoading,
  warnInvalidImageDimensions,
} from "./imageUtils";

/**
 * Shared image primitive. Width and height must be the source file's intrinsic
 * pixel size so the browser can reserve aspect ratio before the file loads.
 * Tailwind classes still control the rendered size.
 */
const OptimizedImage = forwardRef(function OptimizedImage(
  {
    src,
    alt = "",
    width,
    height,
    priority = false,
    loading,
    fetchPriority,
    decoding = "async",
    className,
    style,
    srcSet,
    sizes,
    onLoad,
    onError,
    ...props
  },
  ref,
) {
  warnInvalidImageDimensions(src, width, height);
  const resolved = resolveImageLoading({ priority, loading, fetchPriority });

  return (
    <img
      ref={ref}
      src={src}
      alt={alt}
      width={isPositiveDimension(width) ? width : undefined}
      height={isPositiveDimension(height) ? height : undefined}
      loading={resolved.loading}
      fetchPriority={resolved.fetchPriority}
      decoding={decoding}
      className={className}
      style={style}
      srcSet={srcSet}
      sizes={sizes}
      onLoad={onLoad}
      onError={onError}
      {...props}
    />
  );
});

export default OptimizedImage;
