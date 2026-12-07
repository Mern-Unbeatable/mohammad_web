import Card from '@/components/ui/Card';
import { CancelSubscriptionModal, ResumeSubscriptionModal } from '@/modules/dash/user/subscription';
import { useSubscriptionCard } from '../../hooks/useSubscriptionCard';
import RenewMembershipLink from './RenewMembershipLink';
import SubscriptionCardHeader from './SubscriptionCardHeader';
import SubscriptionDetailsList from './SubscriptionDetailsList';
import SubscriptionSettingsModal from './SubscriptionSettingsModal';

/** `manageable` shows the account actions (settings Actions / Manage tabs, renew), which act on the signed-in account. */
const SubscriptionDetailsCard = ({ subscription, manageable = true, accent = false }) => {
  const card = useSubscriptionCard(subscription);

  return (
    <Card className="h-full overflow-hidden">
      <SubscriptionCardHeader accent={accent} onOpenSettings={card.settings.show} />
      <SubscriptionDetailsList rows={card.rows} statusKey={card.statusKey} />

      {manageable && card.renewLabel ? <RenewMembershipLink label={card.renewLabel} /> : null}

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
      <SubscriptionSettingsModal
        open={card.settings.open}
        onClose={card.settings.hide}
        manageable={manageable}
        actions={{
          renewLabel: card.renewLabel,
          canResume: card.canResume,
          cancelScheduled: card.cancelScheduled,
          canCancel: card.canCancel,
          saving: card.cancel.saving || card.resume.saving,
          // The confirm dialogs sit on the card, so the settings dialog closes before they open.
          onCancel: () => {
            card.settings.hide();
            card.cancel.open();
          },
          onResume: () => {
            card.settings.hide();
            card.resume.open();
          },
        }}
        manage={{
          canManageBilling: card.canManageBilling,
          opening: card.portal.opening,
          busy: card.portal.busy,
          onOpenPortal: card.portal.open,
        }}
      />
    </Card>
  );
};

export default SubscriptionDetailsCard;
