import { Loader2 } from 'lucide-react';
import DashboardPage from '@/components/layout/DashboardPage';
import Card from '@/components/ui/Card';
import { useT } from '@/i18n';
import { featureDisplayLabel } from '../utils/subscriptionCopy';
import StatusBanner from '../components/status/StatusBanner';
import SubscriptionHeader from '../components/layout/SubscriptionHeader';
import CycleToggle from '../components/plans/CycleToggle';
import PlanTierTabs from '../components/plans/PlanTierTabs';
import PlanPricePanel from '../components/plans/PlanPricePanel';
import PlanFeaturesPanel from '../components/plans/PlanFeaturesPanel';
import PlanCards from '../components/plans/PlanCards';
import PlanCardsNotice from '../components/plans/PlanCardsNotice';
import ChangePlanModal from '../components/plans/ChangePlanModal';
import UsageCard from '../components/usage/UsageCard';
import CancelSubscriptionModal from '@/components/modals/subscription/CancelSubscriptionModal';
import ResumeSubscriptionModal from '@/components/modals/subscription/ResumeSubscriptionModal';
import { useSubscriptionPage } from '../hooks/useSubscriptionPage';

const SubscriptionView = () => {
  const t = useT();
  const page = useSubscriptionPage();
  const cardLabels = {
    feature: (feature) => featureDisplayLabel(t, null, feature),
  };

  return (
    <DashboardPage className='pb-10'>
      {/* Height reserved so the title doesn't jump; center while plans load (cardLayout is still false). */}
      <div
        className={`mb-2 flex min-h-[28px] ${
          page.cardLayout || page.plansLoading ? 'justify-center' : ''
        }`}
      >
        {page.showBanner && (
          <StatusBanner subscription={page.currentSub} trialDaysLeft={page.trialDaysLeft} />
        )}
      </div>

      <SubscriptionHeader
        loading={page.plansLoading}
        paymentConfigured={page.paymentConfigured}
        multiTier={Boolean(page.tierTabs)}
        centered={page.cardLayout}
      />

      {page.plansLoading ? (
        <div className="mt-10 flex justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-primary" />
        </div>
      ) : !page.plan ? (
        <p className="mt-10 text-center text-[14px] text-[#64748B]">
          {t('pricing.loadError')}
        </p>
      ) : page.cardLayout ? (
        <>
          <PlanCards
            cards={page.planCards}
            periods={page.periods}
            activePeriod={page.shownPeriod}
            onPeriod={page.setPeriod}
            fallbackFeatures={page.sharedFeatures}
            busy={page.saving}
              onAction={page.runPlanAction}
              labels={cardLabels}
            />
          <PlanCardsNotice notice={page.checkoutNotice} membershipEnded={page.membershipEnded} />
        </>
      ) : (
        <>
          {page.tierTabs ? (
            <PlanTierTabs
              tabs={page.tierTabs}
              selectedTier={page.selectedTier}
              currentTier={page.currentTier}
              onSelect={page.selectTier}
              disabled={page.saving}
            />
          ) : null}

          {!page.tierTabs || Object.keys(page.intervalOptions).length > 1 ? (
            <CycleToggle
              planOptions={page.intervalOptions}
              cycle={page.cycle}
              onChange={page.setCycle}
            />
          ) : null}

          <Card className="mt-6 overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-2">
              {/* Left: price and action. Right: the selected tier's features, allowances and offers. */}
              <PlanPricePanel
                plan={page.plan}
                saving={page.saving}
                disabled={page.subscribeDisabled}
                subscribeLabel={page.subscribeLabel}
                onSubscribe={page.startCheckout}
                vatNote={page.planVatNote}
                notice={page.checkoutNotice}
                showCancel={page.showCancel}
                onCancel={page.openCancel}
                showBilling={page.showBilling}
                billingOpening={page.billingOpening}
                onManageBilling={page.manageBilling}
              />
              <PlanFeaturesPanel
                features={page.features}
                details={page.planPanel}
                tierLabel={page.plan.tierLabel}
                membershipEnded={page.membershipEnded}
              />
            </div>
          </Card>
        </>
      )}

      <UsageCard className="mt-6" />

      <ChangePlanModal
        open={page.confirmChangeOpen}
        plan={page.changeTarget}
        currentPlanLabel={page.currentPlanLabel}
        intervalChange={page.changeIsIntervalSwitch}
        changing={page.saving}
        onClose={page.closeChange}
        onConfirm={page.confirmChange}
      />

      <ResumeSubscriptionModal
        open={page.confirmResumeOpen}
        planLabel={page.resumePlanLabel}
        price={page.resumePrice}
        accessUntil={page.resumeAccessUntil}
        saving={page.saving}
        onClose={page.closeResume}
        onConfirm={page.confirmResume}
      />

      <CancelSubscriptionModal
        open={page.confirmCancelOpen}
        isTrial={page.isTrial}
        pastDue={page.isPastDue}
        accessUntil={page.cancelAccessUntil}
        saving={page.saving}
        onClose={page.closeCancel}
        onConfirm={page.confirmCancel}
      />
    </DashboardPage>
  );
};

export default SubscriptionView;
