import Card from '@/components/ui/Card';
import { CancelSubscriptionModal, ResumeSubscriptionModal } from '@/modules/dash/user/subscription';
import { useSubscriptionCard } from '../../hooks/useSubscriptionCard';
import RenewMembershipLink from './RenewMembershipLink';
import SubscriptionCardHeader from './SubscriptionCardHeader';
import SubscriptionDetailsList from './SubscriptionDetailsList';
import SubscriptionManagePanel from './SubscriptionManagePanel';
import SubscriptionPeriodBar from './SubscriptionPeriodBar';
import SubscriptionSettingsModal from './SubscriptionSettingsModal';

/**
 * `manageable` shows the account actions (cancel, resume, card, renew), which act on the
 * signed-in account. They sit behind the header's gear button, or, with `inline`, directly
 * under the details (no gear button).
 */
const SubscriptionDetailsCard = ({
  subscription,
  manageable = true,
  accent = false,
  inline = false,
}) => {
  const card = useSubscriptionCard(subscription);
  const showPanel = manageable && inline;

  const actions = {
    renewLabel: card.renewLabel,
    canResume: card.canResume,
    cancelScheduled: card.cancelScheduled,
    canCancel: card.canCancel,
    saving: card.cancel.saving || card.resume.saving,
    // Behind the gear, the settings dialog closes before the confirm dialogs (which sit on the card) open.
    onCancel: () => {
      card.settings.hide();
      card.cancel.open();
    },
    onResume: () => {
      card.settings.hide();
      card.resume.open();
    },
  };
  const manage = {
    canManageBilling: card.canManageBilling,
    opening: card.portal.opening,
    busy: card.portal.busy,
    onOpenPortal: card.portal.open,
  };

  return (
    <Card className="h-full overflow-hidden">
      <SubscriptionCardHeader
        accent={accent}
        onOpenSettings={inline ? undefined : card.settings.show}
      />
      <SubscriptionDetailsList rows={card.rows} statusKey={card.statusKey} />
      <SubscriptionPeriodBar progress={card.periodProgress} />

      {showPanel ? (
        <SubscriptionManagePanel actions={actions} manage={manage} />
      ) : manageable && card.renewLabel ? (
        <RenewMembershipLink label={card.renewLabel} />
      ) : null}

      <CancelSubscriptionModal
        open={manageable && card.cancel.confirmOpen}
        isTrial={card.isTrial}
        accessUntil={card.accessUntil}
        saving={card.cancel.saving}
        onClose={card.cancel.close}
        onConfirm={card.cancel.confirm}
      />
      <ResumeSubscriptionModal
        open={manageable && card.resume.confirmOpen}
        planLabel={card.planName}
        price={card.amount}
        accessUntil={card.accessUntil}
        saving={card.resume.saving}
        onClose={card.resume.close}
        onConfirm={card.resume.confirm}
      />
      {inline ? null : (
        <SubscriptionSettingsModal
          open={card.settings.open}
          onClose={card.settings.hide}
          manageable={manageable}
          actions={actions}
          manage={manage}
        />
      )}
    </Card>
  );
};

export default SubscriptionDetailsCard;
