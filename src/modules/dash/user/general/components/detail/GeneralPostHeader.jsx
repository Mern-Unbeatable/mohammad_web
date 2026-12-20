import { Calendar, MapPin } from 'lucide-react';
import { POST_TYPE, POST_TYPE_STYLES } from '../../constant/constants';
import { knownLabel, useLocale, useT } from '@/i18n';
import { formatDate } from '@/shared/utils/dates/date';

/** Cover image, type badge, title, date and category. */
const GeneralPostHeader = ({ post, typeLabels }) => {
  const t = useT();
  const { dateLocale } = useLocale();
  const labels = typeLabels ?? {
    news: t('dash.general.news'),
    document: t('dash.general.document'),
  };
  const rawDate = post.createdAt || post.publishedAt;
  const displayDate = rawDate
    ? formatDate(rawDate, { format: 'monthYear', locale: dateLocale })
    : post.displayDate;
  const category = knownLabel(t, 'dash.general.categories', post.category);

  return (
  <>
    <img
      src={post.image}
      alt=""
      className="aspect-[21/9] w-full rounded-2xl object-cover sm:aspect-[16/7]"
    />

    <span
      className={`mt-5 inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide sm:text-[11px] lg:text-[12px] ${
        POST_TYPE_STYLES[post.type] || POST_TYPE_STYLES[POST_TYPE.NEWS]
      }`}
    >
      {post.type === POST_TYPE.DOCUMENT ? labels.document : labels.news}
    </span>

    <h1 className="mt-3 text-[24px] font-bold leading-tight text-deep-blue sm:text-[28px] lg:text-[32px]">
      {post.title}
    </h1>

    <div className="mt-3 flex flex-wrap items-center gap-4 text-[12px] text-[#98A2B3] sm:text-[13px] lg:text-[14px]">
      <span className="flex items-center gap-1.5">
        <Calendar className="h-3.5 w-3.5" />
        {displayDate}
      </span>
      <span className="flex items-center gap-1.5">
        <MapPin className="h-3.5 w-3.5" />
        {category}
      </span>
    </div>
  </>
  );
};

export default GeneralPostHeader;
