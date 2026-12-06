/**
 * Turns the backend's entitlement decisions into one UI access answer. Pure.
 *
 * The UI never locks on its own judgement: while decisions are loading, when
 * they failed to load, or for a feature the backend did not report, the feature
 * is treated as reachable and the backend's 403 remains the final word.
 */

export const ACCESS_STATUS = Object.freeze({
  ALLOWED: 'allowed',
  DENIED: 'denied',
  LOADING: 'loading',
  ERROR: 'error',
});

/**
 * @param {{ entitlements: object|null, loading?: boolean, error?: object|null }} source
 * @param {string} feature  backend feature key
 */
export function resolveFeatureAccess({ entitlements, loading = false, error = null }, feature) {
  const decision = entitlements?.features?.[feature];

  if (decision) {
    return decision.allowed
      ? { status: ACCESS_STATUS.ALLOWED, allowed: true, code: null, source: decision.source }
      : { status: ACCESS_STATUS.DENIED, allowed: false, code: decision.code, source: null };
  }
  if (entitlements) {
    return { status: ACCESS_STATUS.ALLOWED, allowed: true, code: null, source: null };
  }
  if (loading) {
    return { status: ACCESS_STATUS.LOADING, allowed: true, code: null, source: null };
  }
  if (error) {
    return { status: ACCESS_STATUS.ERROR, allowed: true, code: null, source: null };
  }
  return { status: ACCESS_STATUS.LOADING, allowed: true, code: null, source: null };
}

export const selectSubscriptionsState = (state) => state.userSubscriptions;

export const selectEntitlementsSource = (state) => ({
  entitlements: state.userSubscriptions?.entitlements ?? null,
  loading: Boolean(state.userSubscriptions?.entitlementsLoading),
  error: state.userSubscriptions?.entitlementsError ?? null,
});

/** Subscription status as reported with the entitlements (preferred) or by `/subscriptions/me`. */
export const selectSubscriptionStatus = (state) =>
  state.userSubscriptions?.entitlements?.subscription?.status ||
  String(
    state.userSubscriptions?.subscription?.status ||
      state.userProfile?.user?.subscription?.status ||
      '',
  ).toUpperCase() ||
  null;
