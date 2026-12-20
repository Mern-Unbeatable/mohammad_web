import { RotateCcw } from 'lucide-react';
import ConfirmModal from '@/components/modals/common/ConfirmModal';
import { useT } from '@/i18n';
import { profilePlanLabel } from '@/modules/dash/user/profile/utils/profileDisplay';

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
}) => {
  const t = useT();
  const plan = profilePlanLabel(t, planLabel);
  return (
  <ConfirmModal
    open={open}
    tone="primary"
    icon={RotateCcw}
    confirmIcon={null}
    title={t('dash.profile.resumeTitle')}
    description={
      <div className="space-y-2 text-[14px] leading-relaxed text-[#64748B]">
        {planLabel ? (
          <p>
            {t('dash.profile.planLine', { plan })}
            {price ? ` (${price})` : ''}
          </p>
        ) : null}
        <p>
          {accessUntil
            ? t('dash.profile.resumeEndsOn', { date: accessUntil })
            : t('dash.profile.resumeEndsPeriod')}
        </p>
      </div>
    }
    confirmLabel={t('dash.profile.resume')}
    confirmingLabel={t('dash.profile.resuming')}
    cancelLabel={t('dash.profile.keepCancellation')}
    confirming={saving}
    onClose={onClose}
    onConfirm={onConfirm}
  />
  );
};

export default ResumeSubscriptionModal;
