import { Bell } from 'lucide-react';
import { useT } from '@/i18n';

const NotificationsHeader = ({ onMarkAllRead, disabled }) => {
  const t = useT();
  return (
  <div className="flex items-center justify-between gap-4 border-b border-[#E4E7EC] px-5 py-4 sm:px-6">
    <h1 className="flex min-w-0 items-center gap-2 text-[18px] font-bold text-deep-blue sm:text-[24px]">
      <Bell className="h-5 w-5 shrink-0 text-primary sm:h-6 sm:w-6" aria-hidden="true" />
      <span className="truncate">{t('dash.notifications.title')}</span>
    </h1>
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
