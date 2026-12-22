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

const DESCRIPTION_LIMIT = 160;

const INTERNAL_BRIEF =
  /^(?:#+\s*)?(?:task:|implement\b)|strict development constraints|act as a senior frontend/i;

const stripMarkup = (value) =>
  String(value || "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_~]+/g, "")
    .replace(/\s+/g, " ")
    .trim();

const usableDescription = (value) => {
  const raw = String(value || "").trim();
  if (!raw || /^#{1,6}\s/.test(raw) || INTERNAL_BRIEF.test(raw)) return "";
  return stripMarkup(raw);
};

const clipDescription = (value) =>
  value.length > DESCRIPTION_LIMIT ? `${value.slice(0, DESCRIPTION_LIMIT - 1).trimEnd()}…` : value;

const isInternalBriefPost = (post) => {
  const first = String(post?.summary || (Array.isArray(post?.body) ? post.body[0] : "") || "").trim();
  return (
    INTERNAL_BRIEF.test(first) ||
    /^#{1,6}\s*(?:🎨\s*)?(?:task:|implement\b|styling\b)/i.test(first)
  );
};

/** Plain, short description from existing post text, else the existing fallback string. */
export function postDescription(post, locale) {
  if (isInternalBriefPost(post)) return translate(locale, "general.meta.fallbackDescription");
  const candidates = [post?.summary, ...(Array.isArray(post?.body) ? post.body : [])];
  for (const candidate of candidates) {
    const text = usableDescription(candidate);
    if (text) return clipDescription(text);
  }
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

/** Every public General post from the unclamped catalog. */
export async function collectPublicPosts(api, fetchImpl = fetch) {
  const base = String(api || "").replace(/\/$/, "");
  if (!base) {
    throw new Error("SEO_API_BASE_URL or VITE_API_BASE_URL is required to collect public posts.");
  }

  const posts = [];
  const seen = new Set();
  let page = 1;
  let totalPages = 1;
  do {
    const payload = await readPage(
      fetchImpl,
      `${base}/general/catalog?page=${page}&pageSize=${PAGE_SIZE}&sort=desc`,
    );
    for (const post of rowsFrom(payload)) {
      if (!post?.id || seen.has(post.id)) continue;
      seen.add(post.id);
      posts.push(post);
    }
    totalPages = totalPagesFrom(payload, PAGE_SIZE);
    page += 1;
  } while (page <= totalPages);
  return posts;
}
