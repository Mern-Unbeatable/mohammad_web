import Card from '@/components/ui/Card';
import {
  BillingHistoryModal,
  CancelSubscriptionModal,
  ResumeSubscriptionModal,
} from '@/modules/dash/user/subscription';
import { useSubscriptionCard } from '../../hooks/useSubscriptionCard';
import CancelSubscriptionButton from './CancelSubscriptionButton';
import ManageBillingButton from './ManageBillingButton';
import RenewMembershipLink from './RenewMembershipLink';
import ResumeSubscriptionButton from './ResumeSubscriptionButton';
import SubscriptionCardHeader from './SubscriptionCardHeader';
import SubscriptionDetailsList from './SubscriptionDetailsList';

/** `manageable` shows the cancel action, which acts on the signed-in account. */
const SubscriptionDetailsCard = ({ subscription, manageable = true, accent = false }) => {
  const card = useSubscriptionCard(subscription);

  return (
    <Card className="h-full overflow-hidden">
      <SubscriptionCardHeader accent={accent} onOpenBilling={card.billing.show} />
      <SubscriptionDetailsList rows={card.rows} statusKey={card.statusKey} />

      {manageable && card.renewLabel ? <RenewMembershipLink label={card.renewLabel} /> : null}
      {manageable && card.canResume ? (
        <ResumeSubscriptionButton disabled={card.resume.saving} onClick={card.resume.open} />
      ) : null}
      {manageable && !card.renewLabel && !card.canResume ? (
        <CancelSubscriptionButton
          scheduled={card.cancelScheduled}
          disabled={!card.canCancel || card.cancel.saving}
          onClick={card.cancel.open}
        />
      ) : null}

      {manageable && card.canManageBilling ? (
        <ManageBillingButton
          opening={card.portal.opening}
          disabled={card.portal.busy}
          onClick={card.portal.open}
        />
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
      <BillingHistoryModal open={card.billing.open} onClose={card.billing.hide} />
    </Card>
  );
};

export default SubscriptionDetailsCard;
