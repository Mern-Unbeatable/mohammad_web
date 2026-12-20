import { Crown, Settings } from 'lucide-react';
import { useT } from '@/i18n';

/** Card title plus, when `onOpenSettings` is given, the gear button that opens the settings dialog. */
const SubscriptionCardHeader = ({ accent = false, onOpenSettings }) => {
  const t = useT();
  return (
  <div
    className={`flex items-center justify-between gap-3 border-b px-5 py-4 sm:px-6 ${
      accent ? 'border-primary bg-primary' : 'border-[#E4E7EC]'
    }`}
  >
    <div className="flex min-w-0 items-center gap-2">
      <Crown
        className={`h-4 w-4 shrink-0 ${accent ? 'text-white' : 'text-[#E67E22]'}`}
        aria-hidden
      />
      <h2 className={`text-[16px] font-bold ${accent ? 'text-white' : 'text-deep-blue'}`}>
        {t('dash.profile.subscription')}
      </h2>
    </div>
    {onOpenSettings ? (
      <button
        type="button"
        onClick={onOpenSettings}
        aria-label={t('dash.profile.openSettings')}
        title={t('dash.profile.settings')}
        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors ${
          accent
            ? 'text-white/90 hover:bg-white/15'
            : 'text-[#64748B] hover:bg-[#F2F4F7] hover:text-deep-blue'
        }`}
      >
        <Settings className="h-4 w-4" aria-hidden />
      </button>
    ) : null}
  </div>
  );
};

export default SubscriptionCardHeader;
