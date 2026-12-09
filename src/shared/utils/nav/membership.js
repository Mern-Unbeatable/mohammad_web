import {
  DEFAULT_TRIAL_DAYS,
  EXPIRED_MEMBERSHIP_NAV_IDS,
} from '@/components/navigation/constant/constants';
import { PLAN_TIERS, planTier } from '@/shared/utils/plan/planTier';
import { subscriptionPeriodProgress } from '@/modules/dash/user/profile/utils/subscription';

/** When membership is locked, keep only General and Blogs in the main nav. */
export const navItemsForMembership = (items, { isLocked } = {}) =>
  isLocked
    ? items.filter((item) => EXPIRED_MEMBERSHIP_NAV_IDS.includes(item.id))
    : items;

/**
 * Short active-plan summary for the profile dropdown.
 * `null` when there is no live paid plan to show (trial / upgrade use other banners).
 */
export const dropdownActivePlan = (profile) => {
  if (!profile?.isActive) return null;
  if (profile.membershipStatus === 'trial') return null;

  const sub = profile.subscription;
  if (!sub?.planCode && String(sub?.plan || '').toUpperCase() === 'FREE') return null;

  const tierKey = planTier(sub) ?? 'BASIC';
  const theme = PLAN_TIERS[tierKey];
  const progress = subscriptionPeriodProgress(sub);
  const renews = sub?.renewalDate && sub.renewalDate !== '—' ? sub.renewalDate : null;
  const until = sub?.accessEndsAt && sub.accessEndsAt !== '—' ? sub.accessEndsAt : renews;

  return {
    tierKey,
    label: sub?.planName || theme.label,
    status: sub?.status || 'Active',
    Icon: theme.Icon,
    badge: theme.badge,
    progress,
    footnote: sub?.cancelAtPeriodEnd
      ? until
        ? `Access until ${until}`
        : 'Cancellation scheduled'
      : renews
        ? `Renews ${renews}`
        : null,
  };
};

export const profileSubtitle = (profile) =>
  [profile?.title, profile?.company].filter(Boolean).join(' · ');

export const expiredOrUpgradeText = (membershipStatus) =>
  membershipStatus === 'expired'
    ? 'Your membership has expired.'
    : 'Upgrade for full Lab Unity access.';

/** Profile dropdown: `'trial'`, `'upgrade'` or null. */
export const dropdownMembershipBanner = (profile) => {
  if (profile?.membershipStatus === 'trial') return 'trial';
  if (
    !profile?.isActive ||
    profile?.membershipStatus === 'expired' ||
    profile?.membershipStatus === 'free'
  ) {
    return 'upgrade';
  }
  return null;
};

/** Left sidebar card: `'trial'`, `'upgrade'` or null. */
export const sidebarMembershipCard = (user) => {
  if (!user) return null;
  if (user.membershipStatus === 'trial') return 'trial';
  if (
    user.membershipStatus === 'expired' ||
    user.membershipStatus === 'free' ||
    user.membershipStatus === 'past_due' ||
    (user.membershipStatus === 'cancelled' && !user.isActive)
  ) {
    return 'upgrade';
  }
  return null;
};

/** Trial days and the remaining-time bar width (percent). */
export const trialProgress = (user) => {
  const total = user.trialDaysTotal || DEFAULT_TRIAL_DAYS;
  const left = user.trialDaysLeft ?? 0;
  const progress = Math.min(100, Math.max(0, ((total - left) / total) * 100));
  return { total, left, remainingPercent: 100 - progress };
};
