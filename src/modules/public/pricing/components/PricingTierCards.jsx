import Card from '@/components/ui/Card';
import { useT } from '@/i18n';

const PERIODS = ['month', 'year'];

/**
 * One card per member tier with its monthly (and yearly) price and call to action. Tiers
 * the backend lists but cannot sell yet stay visible and say so.
 */
const PricingTierCards = ({ tiers, actionLabel, onAction }) => {
  const t = useT();
  return (
  <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
    {tiers.map((tier) => (
      <Card key={tier.tier} className="flex flex-col p-6">
        <h2 className="text-[16px] font-bold text-deep-blue">{tier.label}</h2>
        <p className="mt-4 text-[32px] font-bold leading-none text-deep-blue">
          {tier.price}
          <span className="text-[15px] font-semibold text-[#64748B]">
            {' '}
            / {PERIODS.includes(tier.period) ? t(`pricing.periods.${tier.period}`) : tier.period}
          </span>
        </p>
        {tier.yearlyPrice ? (
          <p className="mt-2 text-[13px] text-[#475467]">
            {t('pricing.tierCards.yearlyPrice', { price: tier.yearlyPrice })}
          </p>
        ) : null}
        {tier.vatNote ? <p className="mt-2 text-[12px] text-[#64748B]">{tier.vatNote}</p> : null}
        <p className="mt-3 text-[13px] text-[#64748B]">{t('pricing.tierCards.noCommitment')}</p>
        <button
          type="button"
          onClick={() => onAction(tier)}
          disabled={!tier.available}
          className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#066BB0] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {tier.available ? actionLabel : t('pricing.actions.comingSoon')}
        </button>
      </Card>
    ))}
  </div>
  );
};

export default PricingTierCards;
