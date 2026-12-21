import PublicLink from '@/seo/PublicLink';
import { Calendar } from 'lucide-react';
import Card from '@/components/ui/Card';
import { blogCardTheme } from '@/components/data-display/BlogCard/blogCardTheme';
import { useLocale, useT } from '@/i18n';
import { formatDate } from '@/shared/utils/dates/date';

const typeStyles = {
  news: 'bg-[#FEF3E8] text-[#E67E22]',
  document: 'bg-pink-secondary text-pink-light',
};

const GeneralPostCard = ({
  post,
  variant = 'browse',
  detailHref,
  onEdit,
  onDelete,
  typeLabels,
}) => {
  const t = useT();
  const { dateLocale } = useLocale();
  const labels = typeLabels || { news: t('dash.general.news'), document: t('dash.general.document') };
  const href = detailHref || `/general/${post.id}`;
  const date = post.createdAt
    ? formatDate(post.createdAt, { format: 'long', locale: dateLocale })
    : post.date;

  return (
  <Card className="flex h-full flex-col overflow-hidden">
    <PublicLink to={href} className="relative block aspect-[16/10] overflow-hidden bg-[#F9FAFB]">
      <img src={post.image} alt="" className="h-full w-full object-cover" />
      <span
        className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide sm:text-[11px] lg:text-[12px] ${
          typeStyles[post.type]
        }`}
      >
        {post.type === 'news' ? labels.news : labels.document}
      </span>
    </PublicLink>

    <div className={`flex flex-1 flex-col ${blogCardTheme.bodyPad}`}>
      <PublicLink to={href} className={`hover:text-primary ${blogCardTheme.title}`}>
        {post.title}
      </PublicLink>
      <p className={`mt-2 flex-1 ${blogCardTheme.excerpt}`}>{post.summary}</p>
      <p className={`mt-3 flex items-center gap-1.5 ${blogCardTheme.meta}`}>
        <Calendar className="h-3.5 w-3.5 shrink-0" />
        {date}
      </p>

      {variant === 'mine' ? (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onEdit?.(post.id)}
            className={`rounded-md bg-primary px-3 py-2 text-white hover:bg-[#066BB0] ${blogCardTheme.action}`}
          >
            {t('dash.common.edit')}
          </button>
          <button
            type="button"
            onClick={() => onDelete?.(post.id)}
            className={`rounded-md bg-[#CC1016] px-3 py-2 text-white hover:bg-[#B30E13] ${blogCardTheme.action}`}
          >
            {t('dash.common.delete')}
          </button>
        </div>
      ) : null}

      {variant === 'admin' ? (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onDelete?.(post.id)}
            className={`rounded-md bg-pink-light px-3 py-2 text-white hover:opacity-90 ${blogCardTheme.action}`}
          >
            {t('dash.common.delete')}
          </button>
          <PublicLink
            to={href}
            className={`inline-flex items-center justify-center rounded-md bg-primary px-3 py-2 text-white hover:bg-[#066BB0] ${blogCardTheme.action}`}
          >
            {t('dash.common.viewDetailsCap')}
          </PublicLink>
        </div>
      ) : null}
    </div>
  </Card>
  );
};

export default GeneralPostCard;
