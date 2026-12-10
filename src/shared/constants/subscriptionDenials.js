import { DENIAL_CODES } from '@/features/dash/user/subscriptions/entitlementCatalog';
import { PRICING_PATH } from './subscriptionAccess';

/**
 * User-facing copy for a backend access denial. The code comes from the
 * backend (`SUBSCRIPTION_REQUIRED`, `PLAN_UPGRADE_REQUIRED`, `SUPPLIER_PLAN_REQUIRED`);
 * the subscription status only refines the wording.
 *
 * @returns {{ code: string, title: string, message: string, ctaLabel: string, ctaPath: string }}
 */
export function getDenialCopy(code, { status = null, planCode = null } = {}) {
  if (code === DENIAL_CODES.PLAN_UPGRADE_REQUIRED) {
    return {
      code,
      title: 'Upgrade required',
      message: "Your current plan doesn't include this feature. Upgrade your plan to continue.",
      ctaLabel: 'View Plans',
      ctaPath: PRICING_PATH,
    };
  }

  if (code === DENIAL_CODES.USAGE_LIMIT_REACHED) {
    return {
      code,
      title: 'Monthly limit reached',
      message:
        "You've used this month's allowance for this action on your current plan. It renews at the start of next month, or you can upgrade your plan for a higher limit.",
      ctaLabel: 'View Plans',
      ctaPath: PRICING_PATH,
    };
  }

  if (code === DENIAL_CODES.SUPPLIER_PLAN_REQUIRED) {
    return {
      code,
      title: 'Supplier plan required',
      message: 'An active supplier plan is required to use this feature.',
      ctaLabel: 'View Plans',
      ctaPath: PRICING_PATH,
    };
  }

  const resolved = DENIAL_CODES.SUBSCRIPTION_REQUIRED;
  const normalized = String(status || '').toUpperCase();

  if (normalized === 'PAST_DUE') {
    return {
      code: resolved,
      title: 'Payment issue',
      message:
        "Your last payment didn't go through. Update your payment method to restore access to this feature.",
      ctaLabel: 'Manage Subscription',
      ctaPath: PRICING_PATH,
    };
  }

  if (normalized === 'EXPIRED' || normalized === 'CANCELLED') {
    return {
      code: resolved,
      title: planCode ? 'Your membership has expired.' : 'Your free year has expired.',
      message: planCode
        ? 'Choose a plan to continue using this feature.'
        : 'Choose a plan to continue using this feature.',
      ctaLabel: 'View Pricing Plans',
      ctaPath: PRICING_PATH,
    };
  }

  return {
    code: resolved,
    title: 'Subscription required',
    message: 'An active subscription is required to use this feature. View our pricing plans to continue.',
    ctaLabel: 'View Pricing Plans',
    ctaPath: PRICING_PATH,
  };
}
