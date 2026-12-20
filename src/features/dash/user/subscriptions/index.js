/**
 * User subscriptions feature public API.
 *
 * - subscriptionsApi     → HTTP
 * - subscriptionsThunks  → async actions
 * - subscriptionsSlice   → state + sync reducers
 * - subscriptionsMappers → plan / subscription / entitlement models
 * - entitlementCatalog   → backend feature keys and error codes
 * - entitlementAccess    → pure access resolution + selectors
 * - subscriptionErrors   → reading backend billing codes from API errors
 */

export { default as userSubscriptionsReducer } from "./subscriptionsSlice";
export {
  clearSubscriptionsError,
  clearPlanChange,
  clearCancellation,
  clearResumption,
  invalidateEntitlements,
  entitlementDenied,
} from "./subscriptionsSlice";
export {
  fetchMySubscription,
  fetchPlans,
  fetchEntitlements,
  subscribe,
  changePlan,
  confirmCheckout,
  cancelSubscription,
  resumeSubscription,
  openBillingPortal,
} from "./subscriptionsThunks";
export {
  toPlanModel,
  toSubscriptionModel,
  toPlansList,
  toCatalogue,
  toPlanComparison,
  toEntitlementsModel,
  toUsageModel,
  toPlanChangeResult,
  PLAN_CHANGE_STATUS,
  unwrapSubscribePayload,
} from "./subscriptionsMappers";
export {
  FEATURES,
  FEATURE_KEYS,
  COMMUNITY_FEATURE_KEYS,
  isCommunityFeature,
  DENIAL_CODES,
  SUBSCRIPTION_ERROR_CODES,
  ENTITLEMENTS_TTL_MS,
} from "./entitlementCatalog";
export {
  ACCESS_STATUS,
  resolveFeatureAccess,
  selectSubscriptionsState,
  selectEntitlementsSource,
  selectSubscriptionStatus,
} from "./entitlementAccess";
export {
  getSubscriptionErrorCode,
  getDeniedFeature,
  isFeatureDenial,
  toSubscriptionError,
} from "./subscriptionErrors";
export * as subscriptionsApi from "./subscriptionsApi";
