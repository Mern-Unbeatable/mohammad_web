import { Check, Crown, Loader2, Sparkles, Zap } from 'lucide-react';
import { useT } from '@/i18n';
import PlanDetailsList from './PlanDetailsList';

const PERIOD_LABEL = { month: 'Monthly', year: 'Yearly' };

const DEFAULT_LABELS = {
  billingInterval: 'Billing interval',
  periods: PERIOD_LABEL,
  cardLabel: (name) => `${name} plan`,
  billed: (name, period) => `Lab Unity ${name}, billed ${period === 'year' ? 'yearly' : 'monthly'}`,
  notOnSale: 'Not on sale yet',
  per: (period) => period,
  noCommitment: 'No long-term commitment. Cancel anytime.',
};

/**
 * Header gradient and icon per tier, in the logo's colours: blue, magenta and
 * orange (the logo's green is used for the check marks). The card body is the
 * navy of the "Lab Unity" wordmark (`deep-blue`).
 */
const TIER_THEME = {
  BASIC: { Icon: Zap, header: 'from-[#0b4f94] via-[#0876c4] to-[#0a90dc]' },
  STANDARD: { Icon: Sparkles, header: 'from-[#8f1f7e] via-[#c2185b] to-[#e8236d]' },
  PREMIUM: { Icon: Crown, header: 'from-[#c9560c] via-[#ee7f12] to-[#f59a1c]' },
};

/** Monthly / Yearly switch above the cards; applies to every card. */
const PeriodSwitch = ({ periods, active, onChange, disabled, text }) =>
  periods.length > 1 ? (
    <div
      role="group"
      aria-label={text.billingInterval}
      className="mx-auto mt-6 flex w-full max-w-[320px] rounded-full border border-gray-300 p-1"
    >
      {periods.map((period) => (
        <button
          key={period}
          type="button"
          aria-pressed={active === period}
          disabled={disabled}
          onClick={() => onChange(period)}
          className={`flex-1 rounded-full px-5 py-2 text-[13px] font-semibold transition-colors disabled:cursor-not-allowed ${
            active === period ? 'bg-primary text-white shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {text.periods[period]}
        </button>
      ))}
    </div>
  ) : null;

  const PlanCard = ({ card, fallbackFeatures, busy, onAction, text }) => {
    const theme = TIER_THEME[card.tier] || TIER_THEME.BASIC;
    const price = card.plan;
    const working = busy && card.acting;
    const hasDetails = Boolean(card.panel) || (fallbackFeatures?.length > 0);
    return (
      <article
        aria-label={text.cardLabel(card.label)}
        data-tier={card.tier}
        data-selected={card.selected}
        className={`flex min-w-0 flex-col rounded-[28px] bg-white p-2 shadow ${
          card.selected
            ? 'ring-2 ring-primary ring-offset-2 ring-offset-[#F3F4F6]'
            : 'ring-1 ring-black/10'
        } ${card.available ? '' : 'opacity-70'}`}
      >
        <div className={`flex flex-col items-center rounded-[20px] bg-gradient-to-br ${theme.header} p-5 text-center text-white`}>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/20 text-white">
            <theme.Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 className="mt-3 text-[22px] font-bold leading-tight">{card.label}</h2>
          <p className="mt-1 text-[13px] leading-snug text-white/95">
            {price
              ? text.billed(card.label, price.period)
              : text.notOnSale}
          </p>

          <p className="mt-5 text-[36px] font-bold leading-none">
            {price ? price.price : '—'}
            {price ? (
              <span className="text-[16px] font-semibold text-white/85"> / {text.per(price.period)}</span>
            ) : null}
          </p>
          <p className="mt-2 min-h-[2.25rem] text-[12px] leading-snug text-white/90">
            {card.vatNote || (price ? text.noCommitment : '')}
          </p>

          <button
            type="button"
            onClick={() => onAction(card.key)}
            disabled={busy || card.disabled}
            aria-busy={working || undefined}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-[14px] font-semibold text-[#111827] transition-colors hover:bg-white/90 disabled:cursor-not-allowed disabled:bg-black/25 disabled:text-white/75"
          >
            {working ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {card.buttonLabel}
          </button>
        </div>

        {hasDetails ? (
          <div className="min-w-0 flex-1 px-4 pb-5 pt-5">
            {card.panel ? (
              <PlanDetailsList panel={card.panel} tone="light" flat />
            ) : (
              <ul className="space-y-2.5">
                {fallbackFeatures.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-green-primary"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                    <span className="min-w-0 break-words text-[13px] leading-snug text-[#475467]">
                      {text.feature ? text.feature(feature) : feature}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}
      </article>
    );
  };

/**
 * One card per tier with its price at the chosen interval, action button and
 * feature list. Every card acts on its own plan.
 */
const PlanCards = ({ cards, periods, activePeriod, onPeriod, fallbackFeatures, busy, onAction, labels }) => {
  const t = useT();
  const text = {
    billingInterval: t('pricing.cards.billingInterval'),
    periods: { month: t('pricing.intervals.month'), year: t('pricing.intervals.year') },
    cardLabel: (name) => t('pricing.cards.cardLabel', { name }),
    billed: (name, period) =>
      t(period === 'year' ? 'pricing.cards.billedYearly' : 'pricing.cards.billedMonthly', { name }),
    notOnSale: t('pricing.cards.notOnSale'),
    per: (period) => (period === 'month' || period === 'year' ? t(`pricing.periods.${period}`) : period),
    noCommitment: t('pricing.tierCards.noCommitment'),
    feature: (feature) => feature,
    ...labels,
  };
  return (
  <>
    <PeriodSwitch periods={periods} active={activePeriod} onChange={onPeriod} disabled={busy} text={text} />
    <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
      {cards.map((card) => (
        <PlanCard key={card.tier} card={card} fallbackFeatures={fallbackFeatures} busy={busy} onAction={onAction} text={text} />
      ))}
    </div>
  </>
  );
};

export default PlanCards;
