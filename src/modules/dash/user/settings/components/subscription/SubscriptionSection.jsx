import { Link } from "react-router";
import { Crown } from "lucide-react";
import Card from "@/components/ui/Card";
import { SubscriptionDetailsCard, showsSubscriptionCard } from "@/modules/dash/user/profile";
import { SUBSCRIPTION_PATH } from "../../constant/constants";
import PlanCover from "./PlanCover";

/**
 * Subscription tab: the member's plan, status, renewal and payment details. The gear on the
 * card opens billing history, plan actions (cancel / resume) and card management.
 */
const SubscriptionSection = ({ user }) => {
  if (showsSubscriptionCard(user)) {
    return (
      <div className="space-y-3">
        <PlanCover subscription={user.subscription} />
        <SubscriptionDetailsCard subscription={user.subscription} />
        <p className="px-1 text-[12px] text-[#64748B]">
          Use the settings icon on the card for your billing history, to cancel or resume your plan,
          and to manage your card.{" "}
          <Link to={SUBSCRIPTION_PATH} className="font-semibold text-primary hover:underline">
            Compare plans
          </Link>
        </p>
      </div>
    );
  }

  return (
    <Card className="px-5 py-8 text-center sm:px-6">
      <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-primary">
        <Crown className="h-5 w-5" aria-hidden />
      </span>
      <h2 className="mt-3 text-[16px] font-bold text-deep-blue">No active plan</h2>
      <p className="mx-auto mt-1 max-w-sm text-[13px] text-[#64748B]">
        Choose a plan to unlock the full network: feed, marketplace, recruitment and messaging.
      </p>
      <Link
        to={SUBSCRIPTION_PATH}
        className="mt-4 inline-flex rounded-lg bg-primary px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#066BB0]"
      >
        View plans
      </Link>
    </Card>
  );
};

export default SubscriptionSection;
