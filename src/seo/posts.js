import { translate } from "../i18n/utils/translate.js";

const PAGE_SIZE = 100;

export const postPath = (id) => `/general-posts/${id}`;

const rowsFrom = (payload) => {
  const rows = payload?.data?.data || payload?.data || payload?.items || [];
  return Array.isArray(rows) ? rows : [];
};

const totalPagesFrom = (payload, pageSize) => {
  const meta = payload?.meta || payload?.data?.meta || {};
  const pages = Number(meta.totalPages);
  if (Number.isFinite(pages) && pages > 0) return pages;
  const total = Number(meta.total);
  if (Number.isFinite(total) && total > 0) return Math.max(1, Math.ceil(total / pageSize));
  return 1;
};

/** Existing post summary, else the first body paragraph, else the existing fallback string. */
export function postDescription(post, locale) {
  const summary = String(post?.summary || "").trim();
  if (summary) return summary;
  const body = Array.isArray(post?.body) ? post.body : [];
  const first = body.map((part) => String(part || "").trim()).find(Boolean);
  if (first) return first;
  return translate(locale, "general.meta.fallbackDescription");
}

async function readPage(fetchImpl, url) {
  const response = await fetchImpl(url);
  if (!response.ok) {
    const error = new Error(`Post catalog request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

/**
 * Every public General post. Prefers the unclamped catalog; falls back to the
 * guest list when an older API has no catalog route.
 */
export async function collectPublicPosts(api, fetchImpl = fetch) {
  const base = String(api || "").replace(/\/$/, "");
  if (!base) return [];

  const posts = [];
  const seen = new Set();
  const add = (rows) => {
    for (const post of rows) {
      if (!post?.id || seen.has(post.id)) continue;
      seen.add(post.id);
      posts.push(post);
    }
  };

  try {
    let page = 1;
    let totalPages = 1;
    do {
      const payload = await readPage(
        fetchImpl,
        `${base}/general/catalog?page=${page}&pageSize=${PAGE_SIZE}&sort=desc`,
      );
      add(rowsFrom(payload));
      totalPages = totalPagesFrom(payload, PAGE_SIZE);
      page += 1;
    } while (page <= totalPages);
    return posts;
  } catch (error) {
    // Older APIs treat `/catalog` as an id and reject it with 400.
    if (error?.status && error.status !== 404 && error.status !== 400) throw error;
  }

  const payload = await readPage(fetchImpl, `${base}/general?page=1&pageSize=8&sort=desc`);
  add(rowsFrom(payload));
  return posts;
}
