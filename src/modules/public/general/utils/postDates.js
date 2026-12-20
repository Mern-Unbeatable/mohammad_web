import { toGeneralPostModel } from '@/features/dash/user/general';
import { formatDate } from '@/shared/utils/dates/date';

/** Shared General post model plus the raw publish date, so public pages can format it per locale. */
export const toPublicPostModel = (raw) => {
  const model = toGeneralPostModel(raw);
  return model ? { ...model, publishedAt: raw.date || raw.createdAt || null } : null;
};

/** `date` / `displayDate` formatted for `locale`; posts without `publishedAt` keep theirs. */
export const localizePostDates = (post, locale) => {
  if (!post?.publishedAt) return post;
  return {
    ...post,
    date: formatDate(post.publishedAt, { format: 'long', locale, fallback: post.date }),
    displayDate: formatDate(post.publishedAt, {
      format: 'monthYear',
      locale,
      fallback: post.displayDate,
    }),
  };
};
