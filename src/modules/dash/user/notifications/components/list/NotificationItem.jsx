import { useLocale, useT } from '@/i18n';
import { formatRelativeTime } from '@/shared/utils/dates/date';

const NotificationItem = ({ item, onOpen }) => {
  const t = useT();
  const { dateLocale } = useLocale();
  const time = item.raw?.createdAt
    ? formatRelativeTime(item.raw.createdAt, {
        locale: dateLocale,
        labels: {
          justNow: t('dash.time.justNow'),
          minAgo: (count) => t('dash.time.minAgo', { count }),
          hoursAgo: (count) => t(count === 1 ? 'dash.time.hourOne' : 'dash.time.hourOther', { count }),
          yesterday: t('dash.time.yesterday'),
          daysAgo: (count) => t('dash.time.daysAgo', { count }),
        },
      })
    : item.time;
  return (
  <button
    type="button"
    onClick={() => onOpen(item)}
    className="flex w-full items-start gap-4 px-5 py-4 text-left transition-colors hover:bg-[#F9FAFB] sm:px-6"
  >
    <span
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${item.iconClass}`}
    >
      <item.icon className="h-[18px] w-[18px]" strokeWidth={2} />
    </span>

    <div className="min-w-0 flex-1">
      <p className="text-[14px] font-semibold leading-snug text-deep-blue">{item.title}</p>
      <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-[#64748B]">
        {item.subtitle}
      </p>
      <p className="mt-2 text-[12px] text-[#98A2B3]">{time}</p>
    </div>

    {item.unread ? (
      <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-primary" aria-label={t('dash.notifications.unread')} />
    ) : null}
  </button>
  );
};

export default NotificationItem;
