import { useT } from '@/i18n';

/**
 * Plan selector: one tab per tier. Choosing a tab changes the plan card below.
 * Tiers without an offered plan (e.g. no Stripe price configured yet) stay
 * visible but disabled.
 */
const PlanTierTabs = ({ tabs, selectedTier, currentTier, onSelect, disabled = false }) => {
  const t = useT();
  return (
  <div role="tablist" aria-label={t('dash.subscriptionPage.choosePlan')} className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
    {tabs.map((tab) => {
      const selected = tab.tier === selectedTier;
      const unavailable = !tab.available;
      return (
        <button
          key={tab.tier}
          type="button"
          role="tab"
          aria-selected={selected}
          disabled={unavailable || disabled}
          onClick={() => onSelect(tab)}
          className={`rounded-xl border px-4 py-3 text-left transition-all disabled:cursor-not-allowed ${
            selected
              ? 'border-primary bg-white ring-2 ring-primary/30'
              : 'border-[#E4E7EC] bg-white hover:border-primary/50'
          } ${unavailable ? 'opacity-60' : ''}`}
        >
          <span className="flex items-center justify-between gap-2">
            <span className="text-[14px] font-bold text-deep-blue">{tab.label}</span>
            {tab.tier === currentTier ? (
              <span className="rounded bg-green-secondary px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-green-primary">
                {t('dash.subscriptionPage.current')}
              </span>
            ) : null}
          </span>
          <span className="mt-1 block text-[12px] text-[#64748B]">
            {unavailable
              ? t('pricing.actions.comingSoon')
              : tab.price
                ? `${tab.price}${tab.period ? ` / ${t(`pricing.periods.${tab.period}`)}` : ''}`
                : ''}
          </span>
        </button>
      );
    })}
  </div>
  );
};

export default PlanTierTabs;
