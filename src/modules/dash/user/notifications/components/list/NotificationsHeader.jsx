import { useT } from '@/i18n';

const NotificationsHeader = ({ onMarkAllRead, disabled }) => {
  const t = useT();
  return (
  <div className="flex items-center justify-between gap-4 border-b border-[#E4E7EC] px-5 py-4 sm:px-6">
    <h1 className="text-[22px] font-bold text-deep-blue sm:text-[24px]">{t('dash.notifications.title')}</h1>
    <button
      type="button"
      onClick={onMarkAllRead}
      disabled={disabled}
      className="shrink-0 rounded-lg border border-[#E4E7EC] px-3 py-1.5 text-[12px] font-semibold text-[#475467] hover:bg-[#F9FAFB] disabled:opacity-60"
    >
      {t('dash.notifications.markAll')}
    </button>
  </div>
  );
};

export default NotificationsHeader;
