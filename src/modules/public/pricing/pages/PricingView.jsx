import { Loader2 } from 'lucide-react';
import Container from '@/components/ui/Container';
import Card from '@/components/ui/Card';
import SubscriptionHeader from '@/modules/dash/user/subscription/components/layout/SubscriptionHeader';
import CycleToggle from '@/modules/dash/user/subscription/components/plans/CycleToggle';
import PlanPricePanel from '@/modules/dash/user/subscription/components/plans/PlanPricePanel';
import PlanFeaturesPanel from '@/modules/dash/user/subscription/components/plans/PlanFeaturesPanel';
import PlanCards from '@/modules/dash/user/subscription/components/plans/PlanCards';
import { useT } from '@/i18n';
import DocumentMeta from '@/modules/public/general/components/DocumentMeta';
import PlanComparisonTable from '../components/PlanComparisonTable';
import { PRICING_PATH } from '../constant/constants';
import { usePublicPricing } from '../hooks/usePublicPricing';

const PERIODS = ['month', 'year'];

/** Public /pricing: subscription-style plan cards, Monthly/Yearly switch, comparison table. */
const PricingView = () => {
  const t = useT();
  const pricing = usePublicPricing();
  // Pricing cards keep the colored headers only; features live in the table below.
  const pricingCards = pricing.planCards?.map((card) => ({ ...card, panel: null })) ?? null;
  const per = (period) => (PERIODS.includes(period) ? t(`pricing.periods.${period}`) : period);
  const headerLabels = {
    multiTierTitle: t('pricing.header.title'),
    multiTierSubtitle: t('pricing.header.subtitle'),
    singleTierTitle: t('pricing.header.singleTitle'),
    singleTierSubtitle: t('pricing.header.singleSubtitle'),
  };
  const cardLabels = {
    billingInterval: t('pricing.cards.billingInterval'),
    periods: { month: t('pricing.intervals.month'), year: t('pricing.intervals.year') },
    cardLabel: (name) => t('pricing.cards.cardLabel', { name }),
    billed: (name, period) =>
      t(period === 'year' ? 'pricing.cards.billedYearly' : 'pricing.cards.billedMonthly', { name }),
    notOnSale: t('pricing.cards.notOnSale'),
    per,
    noCommitment: t('pricing.tierCards.noCommitment'),
  };
  const panelLabels = {
    tierBadge: (tier) => t('pricing.panel.tierBadge', { tier }),
    membershipBadge: t('pricing.panel.membershipBadge'),
    per,
    noCommitment: t('pricing.tierCards.noCommitment'),
    perks: t('pricing.panel.perks'),
    footer: t('pricing.panel.footer'),
  };
  const cycleOptions = pricing.planOptions
    ? Object.fromEntries(
        Object.entries(pricing.planOptions).map(([key, option]) => [
          key,
          PERIODS.includes(option.period)
            ? { ...option, intervalLabel: t(`pricing.intervals.${option.period}`) }
            : option,
        ]),
      )
    : pricing.planOptions;

  return (
    <section className="flex-1 bg-gradient-to-br from-secondary via-white to-pink-secondary/60 pb-10 pt-10 lg:pt-0">
      <DocumentMeta
        title={t('pricing.meta.title')}
        description={t('pricing.meta.description')}
        canonicalPath={PRICING_PATH}
      />
      <Container>
        <SubscriptionHeader
          paymentConfigured
          multiTier={pricing.multiTier}
          centered={pricing.multiTier}
          labels={headerLabels}
        />

        {pricing.loading ? (
          <div className="mt-10 flex justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
          </div>
        ) : !pricing.plan && !pricing.multiTier ? (
          <div className="mt-10 text-center text-[14px] text-[#64748B]">
            <p>{t('pricing.loadError')}</p>
            <button
              type="button"
              onClick={pricing.retry}
              className="mt-3 font-semibold text-primary hover:underline"
            >
              {t('pricing.tryAgain')}
            </button>
          </div>
        ) : pricing.multiTier && pricingCards ? (
          <>
            {pricing.trialDays ? (
              <p className="mt-3 text-center text-[14px] text-[#64748B]">
                {t('pricing.trialNotice')}
              </p>
            ) : null}

            <PlanCards
              cards={pricingCards}
              periods={pricing.periods}
              activePeriod={pricing.shownPeriod}
              onPeriod={pricing.setPeriod}
              fallbackFeatures={[]}
              busy={false}
              onAction={pricing.onCardAction}
              labels={cardLabels}
            />

            <PlanComparisonTable tiers={pricing.tiers} rows={pricing.rows} />
          </>
        ) : (
          <>
            <CycleToggle
              planOptions={cycleOptions}
              cycle={pricing.cycle}
              onChange={pricing.setCycle}
            />

            <Card className="mt-6 overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-2">
                <PlanPricePanel
                  plan={pricing.plan}
                  subscribeLabel={pricing.actionLabel}
                  onSubscribe={pricing.onAction}
                  labels={panelLabels}
                />
                <PlanFeaturesPanel
                  features={pricing.features}
                  showHelp={false}
                  everythingIncludedLabel={t('pricing.panel.everythingIncluded')}
                />
              </div>
            </Card>
          </>
        )}
      </Container>
    </section>
  );
};

export default PricingView;
