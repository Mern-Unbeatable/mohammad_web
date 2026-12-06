import { RefreshCw } from 'lucide-react';
import ConfirmModal from '@/components/modals/common/ConfirmModal';

/**
 * Confirms a switch of the live subscription. Proration is described neutrally:
 * the backend decides whether the switch is invoiced now or credited later.
 */
const ChangePlanModal = ({ open, plan, currentPlanLabel, changing, onClose, onConfirm }) => {
  if (!plan) return null;
  return (
    <ConfirmModal
      open={open}
      tone="primary"
      icon={RefreshCw}
      confirmIcon={null}
      title={`Switch to ${plan.label}?`}
      description={
        <div className="space-y-2 text-[14px] leading-relaxed text-[#64748B]">
          <p>
            You&apos;ll move from {currentPlanLabel || 'your current plan'} to{' '}
            <span className="font-semibold text-deep-blue">{plan.label}</span>
            {plan.fullPrice ? ` (${plan.fullPrice})` : ''}.
          </p>
          <p>
            If the new plan costs more, the prorated difference is charged now. If it costs less, the unused
            time is credited to your next invoice.
          </p>
        </div>
      }
      confirmLabel={`Switch to ${plan.label}`}
      confirmingLabel="Switching…"
      cancelLabel="Keep current plan"
      confirming={changing}
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
};

export default ChangePlanModal;
