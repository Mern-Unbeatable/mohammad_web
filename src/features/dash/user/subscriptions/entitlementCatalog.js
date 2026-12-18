/**
 * Identifiers defined by the backend entitlement policy
 * (`server/src/modules/entitlements/featureCatalog.ts`). The frontend only uses
 * them to look up the backend's decisions — it never decides access itself.
 */

/** Feature keys returned by `GET /subscriptions/entitlements` and in 403 `details.feature`. */
export const FEATURES = Object.freeze({
  FEED_READ: 'feed.read',
  FEED_PARTICIPATE: 'feed.participate',
  MARKETPLACE_BROWSE: 'marketplace.browse',
  MARKETPLACE_SELL: 'marketplace.sell',
  MARKETPLACE_CONTACT: 'marketplace.contact',
  RECRUITMENT_BROWSE: 'recruitment.browse',
  RECRUITMENT_APPLY: 'recruitment.apply',
  RECRUITMENT_POST: 'recruitment.post',
  SEARCH_GLOBAL: 'search.global',
  MESSAGING_USE: 'messaging.use',
  CONTACTS_MANAGE: 'contacts.manage',
  GENERAL_PUBLISH: 'general.publish',
  SURPLUS_PUBLISH: 'surplus.publish',
  SURPLUS_CONTACT: 'surplus.contact',
});

export const FEATURE_KEYS = Object.freeze(Object.values(FEATURES));

/**
 * Features inactive members keep (mirrors server `COMMUNITY_FEATURE_KEYS`).
 * Used for nav / gate fallbacks — access still comes from the entitlements API.
 */
export const COMMUNITY_FEATURE_KEYS = Object.freeze([
  FEATURES.FEED_READ,
  FEATURES.FEED_PARTICIPATE,
  FEATURES.CONTACTS_MANAGE,
  FEATURES.MESSAGING_USE,
]);

export const isCommunityFeature = (feature) =>
  Boolean(feature) && COMMUNITY_FEATURE_KEYS.includes(feature);

/** Why a feature is denied (403 `details.code`, or `features[].code` in entitlements). */
export const DENIAL_CODES = Object.freeze({
  SUBSCRIPTION_REQUIRED: 'SUBSCRIPTION_REQUIRED',
  PLAN_UPGRADE_REQUIRED: 'PLAN_UPGRADE_REQUIRED',
  SUPPLIER_PLAN_REQUIRED: 'SUPPLIER_PLAN_REQUIRED',
  /** A monthly allowance for a creating action is used up (only once usage limits are switched on). */
  USAGE_LIMIT_REACHED: 'USAGE_LIMIT_REACHED',
});

/** Billing error codes returned in `details.code` by the subscription endpoints. */
export const SUBSCRIPTION_ERROR_CODES = Object.freeze({
  ...DENIAL_CODES,
  SUBSCRIPTION_ALREADY_ACTIVE: 'SUBSCRIPTION_ALREADY_ACTIVE',
  SUBSCRIPTION_RESUME_AVAILABLE: 'SUBSCRIPTION_RESUME_AVAILABLE',
  PLAN_CHANGE_REQUIRED: 'PLAN_CHANGE_REQUIRED',
  PAYMENT_METHOD_UPDATE_REQUIRED: 'PAYMENT_METHOD_UPDATE_REQUIRED',
  CHECKOUT_IN_PROGRESS: 'CHECKOUT_IN_PROGRESS',
  PLAN_UNAVAILABLE: 'PLAN_UNAVAILABLE',
  PLAN_FAMILY_MISMATCH: 'PLAN_FAMILY_MISMATCH',
  SUBSCRIPTION_NOT_APPLICABLE: 'SUBSCRIPTION_NOT_APPLICABLE',
  NO_ACTIVE_SUBSCRIPTION: 'NO_ACTIVE_SUBSCRIPTION',
  SUBSCRIPTION_NOT_ACTIVE: 'SUBSCRIPTION_NOT_ACTIVE',
  SUBSCRIPTION_OUT_OF_SYNC: 'SUBSCRIPTION_OUT_OF_SYNC',
  NOTHING_TO_RESUME: 'NOTHING_TO_RESUME',
  SUBSCRIPTION_ENDED: 'SUBSCRIPTION_ENDED',
  NO_BILLING_ACCOUNT: 'NO_BILLING_ACCOUNT',
  CHECKOUT_SESSION_NOT_OWNED: 'CHECKOUT_SESSION_NOT_OWNED',
});

/** How long fetched entitlements are reused before a background refresh. */
export const ENTITLEMENTS_TTL_MS = 5 * 60 * 1000;
