import { Clock, MapPin, Pencil } from 'lucide-react';
import { formatDateTime, formatRelativeTime } from '@/shared/utils/dates/date';
import { useLocale, useT } from '@/i18n';

const formatFullDate = (value, locale) =>
  formatDateTime(value, { format: { dateStyle: 'medium', timeStyle: 'short' }, locale }) || undefined;

const iconClass = 'h-3 w-3 shrink-0 text-[#98A2B3]';

/** Time · location · Edited line under a post author's name. */
const PostMeta = ({ post, className = '' }) => {
  const t = useT();
  const { dateLocale } = useLocale();
  const postedAgo = post.createdAt
    ? formatRelativeTime(post.createdAt, { style: 'short', locale: dateLocale })
    : post.postedAgo;
  const location = post.author?.meta;
  if (!location && !postedAgo && !post.edited) return null;

  return (
    <p
      className={`mt-0.5 flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[12px] text-[#667085] ${className}`}
    >
      {postedAgo ? (
        <span className="inline-flex items-center gap-1">
          <Clock className={iconClass} aria-hidden="true" />
          <time dateTime={post.createdAt || undefined} title={formatFullDate(post.createdAt, dateLocale)}>
            {postedAgo}
          </time>
        </span>
      ) : null}
      {location ? (
        <span className="inline-flex min-w-0 items-center gap-1">
          <MapPin className={iconClass} aria-hidden="true" />
          <span className="truncate">{location}</span>
        </span>
      ) : null}
      {post.edited ? (
        <span className="inline-flex items-center gap-1">
          <Pencil className={iconClass} aria-hidden="true" />
          {t('dash.common.edited')}
        </span>
      ) : null}
    </p>
  );
};

export default PostMeta;
