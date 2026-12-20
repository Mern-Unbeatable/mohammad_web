import { Loader2 } from 'lucide-react';
import { useT } from '@/i18n';
import { BANNER_TONE_CLASSES, PLAN_PERKS } from '../../constant/constants';

const DEFAULT_LABELS = {
  tierBadge: (tierLabel) => `Lab Unity ${tierLabel}`,
  membershipBadge: 'Lab Unity Membership',
  per: (period) => period,
  noCommitment: 'No long-term commitment. Cancel anytime.',
  perks: [],
  footer: 'No commitment — Cancel anytime from settings',
};

/** Left half of the plan card: price, perks, subscribe and cancel. */
const PlanPricePanel = ({
  plan,
  saving,
  disabled,
  subscribeLabel,
  onSubscribe,
  vatNote = null,
  notice,
  showCancel,
  onCancel,
  showBilling = false,
  billingOpening = false,
  onManageBilling,
  labels,
}) => {
  const t = useT();
  const text = {
    tierBadge: (tierLabel) => t('pricing.panel.tierBadge', { tier: tierLabel }),
    membershipBadge: t('pricing.panel.membershipBadge'),
    per: (period) => (period === 'month' || period === 'year' ? t(`pricing.periods.${period}`) : period),
    noCommitment: t('pricing.tierCards.noCommitment'),
    perks: t('pricing.panel.perks'),
    footer: t('pricing.panel.footer'),
    ...labels,
  };
  return (
  <div className="min-w-0 border-b border-[#E4E7EC] p-6 sm:p-8 md:border-b-0 md:border-r">
    <span className="inline-flex rounded-md bg-[#E67E22] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
      {plan.tierLabel ? text.tierBadge(plan.tierLabel) : text.membershipBadge}
    </span>

    <p className="mt-5 text-[36px] font-bold leading-none text-deep-blue sm:text-[42px]">
      {plan.price}
      <span className="text-[18px] font-semibold text-[#64748B]">
        {' '}
        / {text.per(plan.period)}
      </span>
    </p>
    {vatNote ? <p className="mt-2 text-[12px] text-[#64748B]">{vatNote}</p> : null}
    <p className="mt-3 text-[14px] text-[#64748B]">{text.noCommitment}</p>

    <ul className="mt-5 space-y-2.5">
      {PLAN_PERKS.map((perk, index) => (
        <li key={perk.label} className="flex items-center gap-2 text-[12px] text-[#64748B]">
          <perk.Icon className="h-4 w-4 shrink-0 text-primary" />
          {text.perks[index] ?? perk.label}
        </li>
      ))}
    </ul>

    <button
      type="button"
      onClick={onSubscribe}
      disabled={saving || disabled}
      aria-busy={(saving && !billingOpening) || undefined}
      className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#066BB0] disabled:opacity-60"
    >
      {saving && !billingOpening ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      {subscribeLabel}
    </button>

    {notice ? (
      <div
        role={notice.tone === 'danger' ? 'alert' : 'status'}
        className={`mt-3 rounded-lg border px-3 py-2 text-[12px] font-medium ${
          BANNER_TONE_CLASSES[notice.tone] || BANNER_TONE_CLASSES.danger
        }`}
      >
        <p>{notice.text}</p>
        {notice.link ? (
          <a
            href={notice.link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1.5 inline-flex font-semibold underline underline-offset-2"
          >
            {notice.link.label}
          </a>
        ) : null}
      </div>
    ) : null}

    {showCancel ? (
      <button
        type="button"
        onClick={onCancel}
        disabled={saving}
        className="mt-3 w-full rounded-lg border border-[#E4E7EC] px-4 py-2.5 text-[13px] font-semibold text-[#475467] transition-colors hover:bg-[#F9FAFB] disabled:opacity-60"
      >
        {t('dash.profile.cancel')}
      </button>
    ) : null}

    {showBilling ? (
      <button
        type="button"
        onClick={onManageBilling}
        disabled={saving}
        aria-busy={billingOpening || undefined}
        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#E4E7EC] px-4 py-2.5 text-[13px] font-semibold text-[#475467] transition-colors hover:bg-[#F9FAFB] disabled:opacity-60"
      >
        {billingOpening ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {billingOpening ? t('dash.profile.openingPortal') : t('dash.subscriptionPage.manageBilling')}
      </button>
    ) : null}

    <p className="mt-3 text-center text-[12px] text-primary">
      {text.footer}
    </p>
  </div>
  );
};

export default PlanPricePanel;
