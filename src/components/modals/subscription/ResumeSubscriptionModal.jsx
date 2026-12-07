import { RotateCcw } from 'lucide-react';
import ConfirmModal from '@/components/modals/common/ConfirmModal';

/**
 * Confirms undoing a scheduled cancellation. Shows the plan and the date the
 * cancellation would take effect when the backend provides them.
 */
const ResumeSubscriptionModal = ({
  open,
  planLabel = null,
  price = null,
  accessUntil = null,
  saving = false,
  onClose,
  onConfirm,
}) => (
  <ConfirmModal
    open={open}
    tone="primary"
    icon={RotateCcw}
    confirmIcon={null}
    title="Resume your subscription?"
    description={
      <div className="space-y-2 text-[14px] leading-relaxed text-[#64748B]">
        {planLabel ? (
          <p>
            Plan: <span className="font-semibold text-deep-blue">{planLabel}</span>
            {price ? ` (${price})` : ''}
          </p>
        ) : null}
        <p>
          Your subscription is set to end{' '}
          {accessUntil ? (
            <>
              on <span className="font-semibold text-deep-blue">{accessUntil}</span>
            </>
          ) : (
            'at the end of the current billing period'
          )}
          . Resuming removes the scheduled cancellation, so it renews automatically and you&apos;ll be charged
          again at the next billing date.
        </p>
      </div>
    }
    confirmLabel="Resume subscription"
    confirmingLabel="Resuming…"
    cancelLabel="Keep cancellation"
    confirming={saving}
    onClose={onClose}
    onConfirm={onConfirm}
  />
);

export default ResumeSubscriptionModal;
