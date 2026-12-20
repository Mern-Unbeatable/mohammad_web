import { RefreshCw } from 'lucide-react';
import ConfirmModal from '@/components/modals/common/ConfirmModal';
import { useT } from '@/i18n';
import { planDisplayLabel, priceDisplayLabel } from '../../utils/subscriptionCopy';

/**
 * Confirms a switch of the live subscription. Proration is described neutrally:
 * the backend decides whether the switch is invoiced now or credited later.
 */
const ChangePlanModal = ({
  open,
  plan,
  currentPlanLabel,
  intervalChange = false,
  changing,
  onClose,
  onConfirm,
}) => {
  const t = useT();
  if (!plan) return null;
  const planLabel = planDisplayLabel(t, plan.label);
  const currentLabel = currentPlanLabel
    ? planDisplayLabel(t, currentPlanLabel)
    : t('dash.subscriptionPage.change.currentFallback');
  return (
    <ConfirmModal
      open={open}
      tone="primary"
      icon={RefreshCw}
      confirmIcon={null}
      title={t('dash.subscriptionPage.change.title', { plan: planLabel })}
      description={
        <div className="space-y-2 text-[14px] leading-relaxed text-[#64748B]">
          <p>
            {t('dash.subscriptionPage.change.from', { current: currentLabel })}{' '}
            <span className="font-semibold text-deep-blue">{planLabel}</span>
            {plan.fullPrice ? ` (${priceDisplayLabel(t, plan.fullPrice)})` : ''}.
          </p>
          {intervalChange ? (
            <p>{t('dash.subscriptionPage.change.intervalBody')}</p>
          ) : (
            <p>{t('dash.subscriptionPage.change.prorationBody')}</p>
          )}
        </div>
      }
      confirmLabel={t('dash.subscriptionPage.switchTo', { plan: planLabel })}
      confirmingLabel={t('dash.subscriptionPage.change.switching')}
      cancelLabel={t('dash.subscriptionPage.change.keep')}
      confirming={changing}
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
};

export default ChangePlanModal;
