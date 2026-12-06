import Card from '@/components/ui/Card';
import {
  BillingHistoryModal,
  CancelSubscriptionModal,
} from '@/modules/dash/user/subscription';
import { useSubscriptionCard } from '../../hooks/useSubscriptionCard';
import CancelSubscriptionButton from './CancelSubscriptionButton';
import RenewMembershipLink from './RenewMembershipLink';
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
      {manageable && !card.renewLabel ? (
        <CancelSubscriptionButton
          scheduled={card.cancelScheduled}
          disabled={!card.canCancel || card.cancel.saving}
          onClick={card.cancel.open}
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
      <BillingHistoryModal open={card.billing.open} onClose={card.billing.hide} />
    </Card>
  );
};

export default SubscriptionDetailsCard;
