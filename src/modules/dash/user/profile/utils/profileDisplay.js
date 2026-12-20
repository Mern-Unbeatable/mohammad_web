import { knownLabel } from "@/i18n";

/** Translate a mapped plan name such as `Basic (Monthly)` or `Free for 1 Year`. */
export function profilePlanLabel(t, planName) {
  if (!planName || planName === "—") return planName;
  if (planName === "Free for 1 Year") return t("dash.profile.freeYear");
  const match = /^(Basic|Standard|Premium)(?: \((Monthly|Yearly)\))?$/.exec(planName);
  if (!match) return planName;
  const plan = knownLabel(t, "dash.profile.tiers", match[1]);
  if (!match[2]) return plan;
  return t("dash.profile.planCycle", {
    plan,
    cycle: knownLabel(t, "dash.profile.cycles", match[2]),
  });
}

/** Translate a renew-link label produced by `renewActionLabel`. */
export function profileRenewLabel(t, label) {
  if (label === "Choose a plan") return t("dash.profile.choosePlan");
  if (label === "Renew membership") return t("dash.profile.renew");
  if (label === "View membership") return t("dash.profile.viewMembership");
  return label;
}

/** Translate known subscription field values; live amounts and unknown text stay. */
export function profileSubscriptionValue(t, label, value) {
  if (label === "Plan Name") return profilePlanLabel(t, value);
  if (label === "Status") return knownLabel(t, "dash.profile.statuses", value);
  if (label === "Billing Cycle") {
    if (value === "Not billed yet") return t("dash.profile.notBilled");
    return knownLabel(t, "dash.profile.cycles", value);
  }
  if (value === "After you subscribe") return t("dash.profile.afterSubscribe");
  if (value === "None (trial)") return t("dash.profile.noneTrial");
  return value;
}
