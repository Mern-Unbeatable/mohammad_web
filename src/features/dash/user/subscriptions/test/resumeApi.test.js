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

const { resumeSubscription } = await import("../subscriptionsApi.js");

afterEach(() => vi.clearAllMocks());

describe("resumeSubscription", () => {
  it("posts to /subscriptions/resume with no body and returns the subscription", async () => {
    const subscription = { status: "ACTIVE", cancelAtPeriodEnd: false };
    post.mockResolvedValue({ data: subscription });

    const result = await resumeSubscription();

    expect(post).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith("/subscriptions/resume");
    expect(result).toBe(subscription);
  });

  it("lets the backend error through unchanged", async () => {
    const error = { status: 409, details: { code: "NOTHING_TO_RESUME" } };
    post.mockRejectedValue(error);
    await expect(resumeSubscription()).rejects.toBe(error);
  });
});
