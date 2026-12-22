import { describe, expect, it } from "vitest";
import { collectPublicPosts, postDescription } from "./posts";

const page = (ids, meta) => ({
  ok: true,
  json: async () => ({ success: true, data: ids.map((id) => ({ id, title: id })), meta }),
});

describe("public post catalog", () => {
  it("pages through the unclamped catalog until every post is collected", async () => {
    const calls = [];
    const fetchImpl = async (url) => {
      calls.push(url);
      if (url.includes("page=1")) return page(["a", "b"], { page: 1, pageSize: 100, total: 3, totalPages: 2 });
      return page(["c"], { page: 2, pageSize: 100, total: 3, totalPages: 2 });
    };

    const posts = await collectPublicPosts("http://api.example/api/v1", fetchImpl);
    expect(posts.map((post) => post.id)).toEqual(["a", "b", "c"]);
    expect(calls).toEqual([
      "http://api.example/api/v1/general/catalog?page=1&pageSize=100&sort=desc",
      "http://api.example/api/v1/general/catalog?page=2&pageSize=100&sort=desc",
    ]);
  });

  it("fails instead of silently using the clamped guest list", async () => {
    const fetchImpl = async (url) => {
      if (url.includes("/general/catalog")) return { ok: false, status: 404, json: async () => ({}) };
      return page(["guest-1"], { page: 1, pageSize: 8, total: 1, totalPages: 1 });
    };
    await expect(collectPublicPosts("http://api.example/api/v1", fetchImpl)).rejects.toThrow(
      "Post catalog request failed (404)",
    );
    await expect(collectPublicPosts("", fetchImpl)).rejects.toThrow(
      "SEO_API_BASE_URL or VITE_API_BASE_URL is required to collect public posts.",
    );
  });

  it("uses the post summary, then the first body paragraph", () => {
    expect(postDescription({ summary: "Short summary", body: ["Body"] }, "en")).toBe("Short summary");
    expect(postDescription({ summary: "", body: ["", "First paragraph"] }, "en")).toBe("First paragraph");
    expect(postDescription({ summary: "", body: [] }, "en")).toBe("General post on Lab Unity");
  });

  it("strips markdown, skips internal briefs, and clips long descriptions", () => {
    expect(postDescription({ summary: "Hello **world**", body: ["Visible paragraph"] }, "en")).toBe(
      "Hello world",
    );
    expect(postDescription({ summary: "## Hello **world**", body: ["Visible paragraph"] }, "en")).toBe(
      "Visible paragraph",
    );
    expect(
      postDescription(
        {
          summary: "## Implement Public General Posts Page (SEO)\n\nImplement a separate page.",
          body: ["- Create the page inside the existing public folder."],
        },
        "en",
      ),
    ).toBe("General post on Lab Unity");
    expect(postDescription({ summary: "A".repeat(200) }, "en")).toHaveLength(160);
    expect(postDescription({ summary: "Keep `code` and [label](https://example.com)." }, "en")).toBe(
      "Keep code and label.",
    );
  });
});
