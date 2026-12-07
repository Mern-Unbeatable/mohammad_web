import { AlertTriangle, Info, RefreshCw } from "lucide-react";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/loader/common/Skeleton";
import { panelSecondaryBtn } from "@/components/layout/panelPageTheme";
import { groupPlanRowsByTier, summarizePlans } from "../../utils/membershipPlans";
import PlanTierCard from "./PlanTierCard";

const Stat = ({ label, value }) => (
  <div className="rounded-xl border border-[#E4E7EC] bg-white px-4 py-3">
    <p className="text-[12px] font-medium text-[#64748B]">{label}</p>
    <p className="mt-0.5 text-[22px] font-bold leading-tight text-deep-blue">{value}</p>
  </div>
);

const PlansSkeleton = () => (
  <div className="space-y-4" aria-busy="true" aria-live="polite">
    <div className="grid grid-cols-2 gap-3">
      <Skeleton className="h-[68px] w-full" rounded="xl" />
      <Skeleton className="h-[68px] w-full" rounded="xl" />
    </div>
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {Array.from({ length: 3 }, (_, i) => (
        <Skeleton key={i} className="h-[300px] w-full" rounded="xl" />
      ))}
    </div>
  </div>
);

/**
 * Read-only membership plans, one card per tier. Prices are the Stripe Prices each plan is
 * configured with, so they are changed in Stripe and the server configuration, not here.
 */
const MembershipSection = ({ plans }) => {
  if (plans.loading) return <PlansSkeleton />;

  if (plans.error) {
    return (
      <Card className="flex flex-col items-center gap-3 px-4 py-10 text-center">
        <p className="text-[14px] text-deep-blue">{plans.error}</p>
        <button type="button" onClick={plans.reload} className={panelSecondaryBtn}>
          <RefreshCw className="mr-1.5 inline h-4 w-4" aria-hidden />
          Retry
        </button>
      </Card>
    );
  }

  const groups = groupPlanRowsByTier(plans.rows);
  const summary = summarizePlans(plans.rows);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:max-w-md">
        <Stat label="Plans on sale" value={`${summary.onSale} of ${summary.total}`} />
        <Stat label="Billed subscribers" value={summary.subscribers} />
      </div>

      {summary.needsSetup > 0 ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-[#FEDF89] bg-[#FFFAEB] px-4 py-3 text-[13px] text-[#B54708]"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {summary.needsSetup === 1
            ? "1 plan can't be bought yet because it has no Stripe price."
            : `${summary.needsSetup} plans can't be bought yet because they have no Stripe price.`}
        </p>
      ) : null}

      {groups.length === 0 ? (
        <Card className="px-4 py-10 text-center text-[14px] text-[#64748B]">
          No membership plans are configured yet.
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {groups.map((group) => (
            <PlanTierCard key={group.tier} group={group} />
          ))}
        </div>
      )}

      <p className="flex items-start gap-2 px-1 text-[13px] text-[#64748B]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
        Prices come from Stripe and are changed there, not here. Create the new price in Stripe,
        then update the plan&apos;s price ID in the server configuration.
      </p>
    </div>
  );
};

export default MembershipSection;
