import { useSelector } from 'react-redux';
import { isSubscriptionActive } from '@/shared/constants/roles';

/**
 * Reads the authenticated member's subscription from the store and derives
 * whether **paid** access is currently allowed. The freshest source wins: the
 * subscription slice (updated after subscribe/cancel) falls back to the profile
 * payload loaded on app start.
 *
 * Until membership is known (`subscriptionReady` or a subscription object),
 * `isLocked` is true so paid chrome does not flash. Once loaded, `isActive`
 * follows the backend (`ACTIVE` / `TRIAL` / unexpired cancel).
 *
 * `isLocked` means paid modules are locked — not that the whole app is. Community
 * nav (feed, contacts, messages) stays available via `EXPIRED_MEMBERSHIP_*` lists
 * and backend `COMMUNITY_BASE` entitlements.
 */
export const useSubscriptionAccess = () => {
  const sliceSubscription = useSelector((state) => state.userSubscriptions?.subscription);
  const subscriptionReady = useSelector((state) =>
    Boolean(state.userSubscriptions?.subscriptionReady),
  );
  const profileSubscription = useSelector(
    (state) => state.userProfile?.user?.subscription || null,
  );

  const subscription = sliceSubscription || profileSubscription || null;
  const loaded = subscriptionReady || subscription != null;
  const status = String(subscription?.status || '').toUpperCase();
  const isActive = loaded ? isSubscriptionActive(subscription) : false;

  return {
    subscription,
    status,
    loaded,
    isActive,
    /** True when paid features should be hidden / locked (community remains). */
    isLocked: !loaded || !isActive,
  };
};

export default useSubscriptionAccess;
