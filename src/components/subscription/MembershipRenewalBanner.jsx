import { Link } from 'react-router';
import { useSubscriptionAccess } from '@/shared/hooks/useSubscriptionAccess';
import { MEMBER_SUBSCRIPTION_PATH } from '@/shared/constants/roles';
import { getDenialCopy } from '@/shared/constants/subscriptionDenials';
import { DENIAL_CODES } from '@/features/dash/user/subscriptions';

/**
 * Non-blocking upgrade prompt for inactive members on community surfaces.
 * Paid routes still use FeatureLockedCard / SubscriptionGate.
 */
const MembershipRenewalBanner = () => {
  const { isLocked, loaded, status, subscription } = useSubscriptionAccess();
  if (!loaded || !isLocked) return null;

  const copy = getDenialCopy(DENIAL_CODES.SUBSCRIPTION_REQUIRED, {
    status,
    planCode: subscription?.planCode ?? null,
  });

  return (
    <div
      className="flex flex-col gap-2 rounded-xl border border-[#F3D2A5] bg-[#FFF8EE] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
      role="status"
    >
      <div className="min-w-0">
        <p className="text-[13px] font-semibold text-deep-blue">{copy.title}</p>
        <p className="mt-0.5 text-[12px] text-[#64748B]">
          You still have access to the community wall, contacts and messaging. Renew to unlock
          marketplace, recruitment and other premium tools.
        </p>
      </div>
      <Link
        to={MEMBER_SUBSCRIPTION_PATH}
        className="inline-flex shrink-0 items-center justify-center rounded-lg bg-primary px-3 py-2 text-[12px] font-semibold text-white hover:opacity-95"
      >
        {copy.ctaLabel || 'View Pricing Plans'}
      </Link>
    </div>
  );
};

export default MembershipRenewalBanner;
