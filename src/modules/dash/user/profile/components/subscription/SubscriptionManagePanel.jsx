import { CreditCard, Receipt, SlidersHorizontal } from 'lucide-react';
import { ActionsTab, BillingTab, ManageTab } from './SubscriptionSettingsTabs';
import { useT } from '@/i18n';

const Section = ({ icon, title, children }) => {
  const Icon = icon;
  return (
    <section aria-label={title}>
      <h3 className="-mb-2 flex items-center gap-2 px-5 pt-5 text-[12px] font-semibold uppercase tracking-wide text-[#64748B] sm:px-6">
        <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden />
        {title}
      </h3>
      {children}
    </section>
  );
};

/**
 * The plan actions, payment method and billing history laid out under the details, for pages
 * that show them directly instead of behind the card's settings button.
 */
const SubscriptionManagePanel = ({ actions, manage }) => {
  const t = useT();
  return (
  <div className="border-t border-[#E4E7EC] bg-slate-50/50 pb-1">
    <Section icon={SlidersHorizontal} title={t('dash.profile.planActions')}>
      <ActionsTab actions={actions} />
    </Section>
    <Section icon={CreditCard} title={t('dash.profile.paymentMethod')}>
      <ManageTab manage={manage} />
    </Section>
    <Section icon={Receipt} title={t('dash.profile.billingHistory')}>
      <BillingTab />
    </Section>
  </div>
  );
};

export default SubscriptionManagePanel;
