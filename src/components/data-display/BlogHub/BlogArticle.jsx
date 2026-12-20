import { Calendar, Clock, User } from 'lucide-react';
import BackLink from '@/components/layout/BackLink';
import { useLocale, useT } from '@/i18n';
import { formatDate } from '@/shared/utils/dates/date';

const metaItem = 'inline-flex items-center gap-1.5';

const BlogArticle = ({ detail, basePath }) => {
  const t = useT();
  const { dateLocale } = useLocale();
  const rawDate = detail.raw?.date || detail.raw?.publishedAt;
  const publishedOn = rawDate
    ? formatDate(rawDate, { format: 'long', locale: dateLocale })
    : detail.publishedOn;
  const readMinutes = String(detail.raw?.readTime ?? detail.readTime ?? '').match(/\d+/);
  const readTime = readMinutes
    ? t('dash.blogs.readTime', { count: Number(readMinutes[0]) })
    : detail.readTime;

  return (
  <article className="min-w-0">
    <BackLink to={basePath} className="mb-4 sm:mb-5">
      {t('dash.blogs.back')}
    </BackLink>

    <img
      src={detail.image}
      alt=""
      className="aspect-[16/9] w-full rounded-lg object-cover sm:rounded-xl"
    />

    <h1 className="mt-5 text-[22px] font-bold leading-tight text-deep-blue sm:mt-6 sm:text-[28px] lg:text-[32px]">
      {detail.title}
    </h1>

    <p className="mt-3 flex flex-col gap-1.5 text-[12px] text-[#64748B] sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-2 sm:text-[13px]">
      <span className={metaItem}>
        <User className="h-3.5 w-3.5 shrink-0" aria-hidden />
        {t('dash.blogs.by', { name: detail.authorDisplay })}
      </span>
      <span className="hidden sm:inline" aria-hidden>
        |
      </span>
      <span className={metaItem}>
        <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden />
        {t('dash.blogs.publishedOn', { date: publishedOn })}
      </span>
      <span className="hidden sm:inline" aria-hidden>
        |
      </span>
      <span className={metaItem}>
        <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden />
        {readTime}
      </span>
    </p>

    <div className="mt-6 space-y-4 sm:mt-8">
      {detail.body.map((paragraph) => (
        <p key={paragraph} className="text-[14px] leading-[1.75] text-[#475467] sm:text-[15px]">
          {paragraph}
        </p>
      ))}
    </div>
  </article>
  );
};

export default BlogArticle;
