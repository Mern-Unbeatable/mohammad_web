import { Users } from "lucide-react";
import Card from "@/components/ui/Card";
import { PLAN_TIERS } from "@/shared/utils/plan/planTier";
import { PLAN_STATE } from "../../utils/membershipPlans";

const STATE_PILL = {
  [PLAN_STATE.ON_SALE]: { text: "On sale", className: "bg-[#ECFDF3] text-[#067647]" },
  [PLAN_STATE.NOT_CONFIGURED]: { text: "Not on sale", className: "bg-[#FFFAEB] text-[#B54708]" },
  [PLAN_STATE.WITHDRAWN]: { text: "Withdrawn", className: "bg-[#F2F4F7] text-[#475467]" },
};

/** One billing interval of a tier: price, whether it can be bought, and why not. */
const IntervalRow = ({ title, row }) => {
  if (!row) {
    return (
      <div className="px-4 py-3.5 sm:px-5">
        <p className="text-[12px] font-semibold uppercase tracking-wide text-[#98A2B3]">{title}</p>
        <p className="mt-1 text-[13px] text-[#98A2B3]">Not offered</p>
      </div>
    );
  }
  const pill = STATE_PILL[row.state];
  return (
    <div className="px-4 py-3.5 sm:px-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[12px] font-semibold uppercase tracking-wide text-[#64748B]">{title}</p>
        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${pill.className}`}>
          {pill.text}
        </span>
      </div>
      <p className="mt-1 text-deep-blue">
        <span className="text-[22px] font-bold">{row.amount}</span>
        <span className="ml-1 text-[13px] text-[#64748B]">/ {row.unit}</span>
      </p>
      {row.vat ? <p className="text-[12px] text-[#64748B]">{row.vat}</p> : null}
      {row.state === PLAN_STATE.NOT_CONFIGURED ? (
        <p className="mt-1.5 text-[12px] leading-snug text-[#B54708]">
          Add the Stripe price ID as <code className="font-mono text-[11px]">{row.envKey}</code> to start
          selling it.
        </p>
      ) : null}
      {row.state === PLAN_STATE.WITHDRAWN ? (
        <p className="mt-1.5 text-[12px] leading-snug text-[#64748B]">
          An admin withdrew this plan, so members can&apos;t buy it.
        </p>
      ) : null}
    </div>
  );
};

/** A tier in its plan-card colours, with its monthly and yearly price. */
const PlanTierCard = ({ group }) => {
  const theme = PLAN_TIERS[group.tier];
  const Icon = theme.Icon;

  return (
    <Card className="overflow-hidden">
      <div className={`flex items-center gap-3 bg-gradient-to-br ${theme.gradient} px-4 py-4 text-white sm:px-5`}>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20">
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <h3 className="text-[17px] font-bold leading-tight">{group.label}</h3>
          <p className="mt-0.5 inline-flex items-center gap-1.5 text-[12px] text-white/85">
            <Users className="h-3.5 w-3.5" aria-hidden />
            {group.subscribers} billed {group.subscribers === 1 ? "subscriber" : "subscribers"}
          </p>
        </div>
      </div>
      <div className="divide-y divide-[#E4E7EC]">
        <IntervalRow title="Monthly" row={group.monthly} />
        <IntervalRow title="Yearly" row={group.yearly} />
      </div>
    </Card>
  );
};

export default PlanTierCard;
