import { describe, expect, it } from "vitest";
import { isSpaPath } from "../../scripts/serve-dist.mjs";

describe("production SPA routes", () => {
  it("keeps auth and app routes on the shell and leaves unknown public paths unmatched", () => {
    expect(isSpaPath("/auth/login")).toBe(true);
    expect(isSpaPath("/login")).toBe(true);
    expect(isSpaPath("/feed")).toBe(true);
    expect(isSpaPath("/general")).toBe(true);
    expect(isSpaPath("/general/my-posts")).toBe(true);
    expect(isSpaPath("/admin/users")).toBe(true);
    expect(isSpaPath("/supplier/ads")).toBe(true);
    expect(isSpaPath("/general-posts/292eab13-859e-4117-b851-652bea052914")).toBe(true);
    expect(isSpaPath("/fr/general-posts/292eab13-859e-4117-b851-652bea052914")).toBe(true);
    expect(isSpaPath("/about")).toBe(false);
    expect(isSpaPath("/general-posts")).toBe(false);
    expect(isSpaPath("/does-not-exist")).toBe(false);
    expect(isSpaPath("/fr/missing-page")).toBe(false);
  });
});
