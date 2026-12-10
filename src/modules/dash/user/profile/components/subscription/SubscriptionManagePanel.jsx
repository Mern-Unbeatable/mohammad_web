import { CreditCard, Receipt, SlidersHorizontal } from 'lucide-react';
import { ActionsTab, BillingTab, ManageTab } from './SubscriptionSettingsTabs';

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
const SubscriptionManagePanel = ({ actions, manage }) => (
  <div className="border-t border-[#E4E7EC] bg-slate-50/50 pb-1">
    <Section icon={SlidersHorizontal} title="Plan actions">
      <ActionsTab actions={actions} />
    </Section>
    <Section icon={CreditCard} title="Payment method">
      <ManageTab manage={manage} />
    </Section>
    <Section icon={Receipt} title="Billing history">
      <BillingTab />
    </Section>
  </div>
);

export default SubscriptionManagePanel;
