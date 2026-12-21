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

  it("falls back to the guest list when the catalog route is missing", async () => {
    const fetchImpl = async (url) => {
      if (url.includes("/general/catalog")) return { ok: false, status: 404, json: async () => ({}) };
      return page(["guest-1"], { page: 1, pageSize: 8, total: 1, totalPages: 1 });
    };
    const posts = await collectPublicPosts("http://api.example/api/v1", fetchImpl);
    expect(posts.map((post) => post.id)).toEqual(["guest-1"]);
  });

  it("uses the post summary, then the first body paragraph", () => {
    expect(postDescription({ summary: "Short summary", body: ["Body"] }, "en")).toBe("Short summary");
    expect(postDescription({ summary: "", body: ["", "First paragraph"] }, "en")).toBe("First paragraph");
    expect(postDescription({ summary: "", body: [] }, "en")).toBe("General post on Lab Unity");
  });
});
