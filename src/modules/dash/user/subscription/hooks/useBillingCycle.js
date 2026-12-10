import { useState } from 'react';
import { resolveCycle, subscriptionCycle } from '../utils/plans';

/**
 * Selected plan key (`monthly`, `yearly`, `standard-monthly`, …). A user's
 * choice holds until the current plan changes (e.g. after checkout), which
 * resets the selection to that plan. `currentKey` is the member's own plan when
 * it is one of the offered options (needed for tiers beyond Basic).
 */
export const useBillingCycle = ({ planOptions, subscriptionPlan, currentKey = null }) => {
  const planKey = currentKey ?? subscriptionCycle(subscriptionPlan);
  const [choice, setChoice] = useState({ planKey, cycle: null });
  const chosen = choice.planKey === planKey ? choice.cycle : null;

  const cycle = resolveCycle({ chosen, subscriptionPlan, planOptions, currentKey });
  const setCycle = (next) => setChoice({ planKey, cycle: next });

  return [cycle, setCycle];
};
