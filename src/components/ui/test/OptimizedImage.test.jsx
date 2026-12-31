import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import OptimizedImage from "../OptimizedImage";
import {
  isPositiveDimension,
  resolveImageLoading,
} from "../OptimizedImage/imageUtils";

const render = (props) =>
  renderToStaticMarkup(
    <OptimizedImage src="/hero.png" alt="Hero" width={539} height={468} {...props} />,
  );

describe("imageUtils", () => {
  it("accepts only positive finite dimensions", () => {
    expect(isPositiveDimension(539)).toBe(true);
    expect(isPositiveDimension(0)).toBe(false);
    expect(isPositiveDimension("539")).toBe(false);
  });

  it("loads priority images eagerly and everything else lazily", () => {
    expect(resolveImageLoading({ priority: true })).toEqual({
      loading: "eager",
      fetchPriority: "high",
    });
    expect(resolveImageLoading()).toEqual({
      loading: "lazy",
      fetchPriority: undefined,
    });
    expect(resolveImageLoading({ priority: true, loading: "lazy", fetchPriority: "low" })).toEqual({
      loading: "lazy",
      fetchPriority: "low",
    });
  });
});

describe("OptimizedImage", () => {
  it("reserves intrinsic size and lazy-loads by default", () => {
    const html = render();
    expect(html).toContain('width="539"');
    expect(html).toContain('height="468"');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain('decoding="async"');
    expect(html).not.toContain("fetchPriority");
    expect(html).not.toContain("fetchpriority");
  });

  it("marks priority images as eager with high fetch priority", () => {
    const html = render({ priority: true, className: "w-full" });
    expect(html).toContain('loading="eager"');
    expect(html).toMatch(/fetchpriority="high"/i);
    expect(html).toContain('class="w-full"');
  });

  it("warns in development when dimensions are missing", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const html = render({ width: undefined, height: undefined });
    expect(warn).toHaveBeenCalledOnce();
    expect(html).not.toContain("width=");
    warn.mockRestore();
  });
});
