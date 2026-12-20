import { useEffect, useState } from 'react';
import { Settings, X } from 'lucide-react';
import SegmentedTabs from '@/components/common/SegmentedTabs/SegmentedTabs';
import { useBodyScrollLock } from '@/shared/hooks/useBodyScrollLock';
import { ActionsTab, BillingTab, ManageTab } from './SubscriptionSettingsTabs';
import { useT } from '@/i18n';

const TAB = { BILLING: 'billing', ACTIONS: 'actions', MANAGE: 'manage' };

const Dialog = ({ onClose, initialTab, tabs, actions, manage }) => {
  const t = useT();
  const [tab, setTab] = useState(initialTab);
  useBodyScrollLock(true);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="relative flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/5"
        role="dialog"
        aria-modal="true"
        aria-labelledby="subscription-settings-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative flex items-start gap-3 border-b border-slate-100 px-6 pb-4 pt-6">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 ring-8 ring-slate-50">
            <Settings className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1 pr-6">
            <h2
              id="subscription-settings-title"
              className="text-lg font-semibold leading-snug tracking-tight text-slate-900"
            >
              {t('dash.profile.settings')}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {t('dash.profile.settingsHint')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('dash.profile.closeSettings')}
            className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {tabs.length > 1 ? (
          <div className="border-b border-slate-100 px-6 py-3">
            <SegmentedTabs tabs={tabs} activeTab={tab} onTabChange={setTab} ariaLabel={t('dash.profile.settings')} />
          </div>
        ) : null}

        <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50/50" role="tabpanel" aria-label={tab}>
          {tab === TAB.ACTIONS ? <ActionsTab actions={actions} /> : null}
          {tab === TAB.MANAGE ? <ManageTab manage={manage} /> : null}
          {tab === TAB.BILLING ? <BillingTab /> : null}
        </div>

        <div className="flex shrink-0 justify-end border-t border-slate-100 bg-slate-50/50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
          >
            {t('dash.common.close')}
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Gear-button dialog of the subscription card. Billing shows the payment history; Actions and
 * Manage only appear for the signed-in member (`manageable`), not in the read-only admin view.
 */
const SubscriptionSettingsModal = ({
  open,
  onClose,
  manageable = true,
  initialTab = TAB.BILLING,
  actions,
  manage,
}) => {
  const t = useT();
  if (!open) return null;
  const allTabs = [
    { id: TAB.BILLING, label: t('dash.profile.billing') },
    { id: TAB.ACTIONS, label: t('dash.profile.actions') },
    { id: TAB.MANAGE, label: t('dash.profile.manage') },
  ];
  const tabs = manageable ? allTabs : allTabs.filter((item) => item.id === TAB.BILLING);
  return (
    <Dialog
      onClose={onClose}
      initialTab={manageable ? initialTab : TAB.BILLING}
      tabs={tabs}
      actions={actions}
      manage={manage}
    />
  );
};

export { TAB as SETTINGS_TAB };
export default SubscriptionSettingsModal;
