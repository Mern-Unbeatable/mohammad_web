import { useLocation } from 'react-router';
import {
  ACCESS_STATUS,
  DENIAL_CODES,
  isCommunityFeature,
} from '@/features/dash/user/subscriptions';
import { useFeatureAccess } from '@/shared/hooks/useFeatureAccess';
import { useSubscriptionAccess } from '@/shared/hooks/useSubscriptionAccess';
import { routeFeature, stripPathPrefix } from '@/shared/constants/subscriptionAccess';
import { getDenialCopy } from '@/shared/constants/subscriptionDenials';
import AccessCheckState from './AccessCheckState';
import FeatureLockedCard from './FeatureLockedCard';

/** Centers the lock / access-check card in the dashboard main area. */
const CenteredGate = ({ children }) => (
  <div className="flex flex-1 flex-col items-center justify-center px-4 py-10">
    {children}
  </div>
);

const Locked = ({ copy }) => (
  <CenteredGate>
    <FeatureLockedCard copy={copy} />
  </CenteredGate>
);

/**
 * Route-level gate around the member dashboard outlet. Each route is mapped to
 * the backend feature it depends on (`routeFeature`), and the backend's
 * entitlement decision for that feature decides what renders:
 *
 * - allowed → the page
 * - denied → the subscription-required / upgrade-required screen
 * - membership or entitlements still unknown → access check (never the page)
 * - decisions failed to load → falls back to `/subscriptions/me` (`isActive`)
 *
 * Routes without a gated feature (subscription, profile, blogs, …) always pass.
 * It also loads the decisions once for the whole dashboard.
 *
 * `pathPrefix` lets another panel reuse the member route map (the supplier
 * panel mounts the same features under `/supplier`). `memberFallback: false`
 * skips the `/subscriptions/me` fallback, which only describes member plans.
 */
const SubscriptionGate = ({ children, pathPrefix = '', memberFallback = true }) => {
  const location = useLocation();
  const feature = routeFeature(stripPathPrefix(location.pathname, pathPrefix));
  const access = useFeatureAccess(feature);
  const subscriptionAccess = useSubscriptionAccess();
  const legacy = memberFallback ? subscriptionAccess : { isLocked: false, loaded: true };

  if (!feature) return children;

  if (access.status === ACCESS_STATUS.DENIED) return <Locked copy={access.copy} />;

  // Entitlements already decided allow — do not wait on `/subscriptions/me`.
  if (access.status === ACCESS_STATUS.ALLOWED) return children;

  const membershipUnknown = memberFallback && !subscriptionAccess.loaded;
  if (membershipUnknown || access.status === ACCESS_STATUS.LOADING) {
    return (
      <CenteredGate>
        <AccessCheckState />
      </CenteredGate>
    );
  }

  if (legacy.isLocked && access.status === ACCESS_STATUS.ERROR) {
    // Community routes stay open if entitlements fail to load; paid routes fall back to lock.
    if (isCommunityFeature(feature)) return children;
    return (
      <Locked
        copy={getDenialCopy(DENIAL_CODES.SUBSCRIPTION_REQUIRED, {
          status: legacy.status,
          planCode: legacy.subscription?.planCode ?? null,
        })}
      />
    );
  }

  return children;
};

export default SubscriptionGate;
