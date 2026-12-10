import { useSelector } from 'react-redux';
import { isSubscriptionActive } from '@/shared/constants/roles';

/**
 * Reads the authenticated member's subscription from the store and derives
 * whether premium access is currently allowed. The freshest source wins: the
 * subscription slice (updated after subscribe/cancel) falls back to the profile
 * payload loaded on app start.
 *
 * Until membership is known (`subscriptionReady` or a subscription object),
 * `isLocked` is true so the navbar and gates do not flash premium UI. Once
 * loaded, `isActive` follows the backend (`ACTIVE` / `TRIAL` / unexpired cancel).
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
    isLocked: !loaded || !isActive,
  };
};

export default useSubscriptionAccess;
