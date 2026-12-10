import { Loader2 } from 'lucide-react';
import Container from '@/components/ui/Container';
import Card from '@/components/ui/Card';
import SubscriptionHeader from '@/modules/dash/user/subscription/components/layout/SubscriptionHeader';
import CycleToggle from '@/modules/dash/user/subscription/components/plans/CycleToggle';
import PlanPricePanel from '@/modules/dash/user/subscription/components/plans/PlanPricePanel';
import PlanFeaturesPanel from '@/modules/dash/user/subscription/components/plans/PlanFeaturesPanel';
import PlanCards from '@/modules/dash/user/subscription/components/plans/PlanCards';
import PlanComparisonTable from '../components/PlanComparisonTable';
import { usePublicPricing } from '../hooks/usePublicPricing';

/** Public /pricing: subscription-style plan cards, Monthly/Yearly switch, comparison table. */
const PricingView = () => {
  const pricing = usePublicPricing();
  // Pricing cards keep the colored headers only; features live in the table below.
  const pricingCards = pricing.planCards?.map((card) => ({ ...card, panel: null })) ?? null;

  return (
    <section className="flex-1 bg-gradient-to-br from-secondary via-white to-pink-secondary/60 pb-10 pt-10 lg:pt-0">
      <Container>
        <SubscriptionHeader
          paymentConfigured
          multiTier={pricing.multiTier}
          centered={pricing.multiTier}
        />

        {pricing.loading ? (
          <div className="mt-10 flex justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
          </div>
        ) : !pricing.plan && !pricing.multiTier ? (
          <div className="mt-10 text-center text-[14px] text-[#64748B]">
            <p>Unable to load subscription plans.</p>
            <button
              type="button"
              onClick={pricing.retry}
              className="mt-3 font-semibold text-primary hover:underline"
            >
              Try again
            </button>
          </div>
        ) : pricing.multiTier && pricingCards ? (
          <>
            {pricing.trialDays ? (
              <p className="mt-3 text-center text-[14px] text-[#64748B]">
                New members start with a 1 year free trial.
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
            />

            <PlanComparisonTable tiers={pricing.tiers} rows={pricing.rows} />
          </>
        ) : (
          <>
            <CycleToggle
              planOptions={pricing.planOptions}
              cycle={pricing.cycle}
              onChange={pricing.setCycle}
            />

            <Card className="mt-6 overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-2">
                <PlanPricePanel
                  plan={pricing.plan}
                  subscribeLabel={pricing.actionLabel}
                  onSubscribe={pricing.onAction}
                />
                <PlanFeaturesPanel features={pricing.features} showHelp={false} />
              </div>
            </Card>
          </>
        )}
      </Container>
    </section>
  );
};

export default PricingView;
