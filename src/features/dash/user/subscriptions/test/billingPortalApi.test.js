import { afterEach, describe, expect, it, vi } from "vitest";

const { post } = vi.hoisted(() => ({ post: vi.fn() }));

vi.mock("@/config", async () => {
  const { API_ENDPOINTS } = await import("@/config/endpoints");
  return {
    crudService: { post },
    API_ENDPOINTS,
    unwrapApiData: (response) => response?.data,
    getApiErrorMessage: vi.fn(),
  };
});

const { createBillingPortalSession } = await import("../subscriptionsApi.js");

afterEach(() => vi.clearAllMocks());

describe("createBillingPortalSession", () => {
  it("posts to /subscriptions/billing-portal with no body and returns the url", async () => {
    post.mockResolvedValue({ data: { url: "https://billing.stripe.com/p/session/x" } });

    const result = await createBillingPortalSession();

    expect(post).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith("/subscriptions/billing-portal");
    expect(result).toEqual({ url: "https://billing.stripe.com/p/session/x" });
  });

  it("keeps only the url from the response", async () => {
    post.mockResolvedValue({ data: { url: "https://billing.stripe.com/p/x", customer: "cus_1", secret: "s" } });
    expect(await createBillingPortalSession()).toEqual({ url: "https://billing.stripe.com/p/x" });
  });

  it.each([
    ["no data", {}],
    ["a non-string url", { data: { url: { href: "https://x" } } }],
    ["a missing url", { data: {} }],
  ])("returns a null url for %s", async (_label, response) => {
    post.mockResolvedValue(response);
    expect(await createBillingPortalSession()).toEqual({ url: null });
  });

  it("lets the backend error through unchanged", async () => {
    const error = { status: 409, details: { code: "NO_BILLING_ACCOUNT" } };
    post.mockRejectedValue(error);
    await expect(createBillingPortalSession()).rejects.toBe(error);
  });
});
