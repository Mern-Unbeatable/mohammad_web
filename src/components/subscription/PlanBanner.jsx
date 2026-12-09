import { Link } from 'react-router';
import { planCover } from '@/modules/dash/user/settings/utils/plan';
import { dropdownActivePlan } from '@/shared/utils/nav/membership';
import { SUBSCRIPTION_PATH } from '@/components/navigation/constant/constants';

const SIZE = {
  default: {
    wrap: 'gap-4 px-5 py-6 sm:px-6 sm:py-7',
    iconBox: 'h-12 w-12 rounded-xl',
    icon: 'h-6 w-6',
    eyebrow: 'text-[12px]',
    title: 'text-[20px] sm:text-[22px]',
    subtitle: 'text-[13px]',
    badge: 'px-3 py-1 text-[12px]',
    orbA: '-right-10 -top-12 h-40 w-40',
    orbB: '-bottom-16 right-16 h-36 w-36',
  },
  compact: {
    wrap: 'gap-3 px-3.5 py-3.5',
    iconBox: 'h-10 w-10 rounded-xl',
    icon: 'h-5 w-5',
    eyebrow: 'text-[10px]',
    title: 'text-[15px]',
    subtitle: 'text-[12px]',
    badge: 'px-2.5 py-1 text-[11px]',
    orbA: '-right-8 -top-10 h-28 w-28',
    orbB: '-bottom-12 right-10 h-24 w-24',
  },
};

/**
 * Tier-coloured plan banner (Your plan / Lab Unity Basic / Active).
 * Pass `subscription` for the cover content; optional `to` / `onClick` make it a link.
 */
export const PlanBanner = ({
  subscription,
  to,
  onClick,
  size = 'default',
  className = '',
  testId = 'plan-banner',
}) => {
  if (!subscription) return null;

  const cover = planCover(subscription);
  const { Icon } = cover;
  const s = SIZE[size] || SIZE.default;
  const classes = `relative flex items-center overflow-hidden rounded-xl bg-gradient-to-br ${cover.gradient} text-white ${s.wrap} ${className}`.trim();

  const body = (
    <>
      <span
        className={`pointer-events-none absolute rounded-full bg-white/10 ${s.orbA}`}
        aria-hidden
      />
      <span
        className={`pointer-events-none absolute rounded-full bg-white/10 ${s.orbB}`}
        aria-hidden
      />

      <span
        className={`relative flex shrink-0 items-center justify-center bg-white/20 ${s.iconBox}`}
      >
        <Icon className={s.icon} aria-hidden />
      </span>

      <span className="relative min-w-0 flex-1">
        <span
          className={`block font-semibold uppercase tracking-wide text-white/80 ${s.eyebrow}`}
        >
          Your plan
        </span>
        <span className={`mt-0.5 block truncate font-bold leading-tight ${s.title}`}>
          {cover.title}
        </span>
        <span className={`mt-0.5 block text-white/85 ${s.subtitle}`}>{cover.subtitle}</span>
      </span>

      {cover.status ? (
        <span
          className={`relative shrink-0 rounded-full bg-white/20 font-semibold ${s.badge}`}
        >
          {cover.status}
        </span>
      ) : null}
    </>
  );

  if (to) {
    return (
      <Link
        to={to}
        onClick={onClick}
        data-testid={testId}
        className={`${classes} transition-opacity hover:opacity-95`}
      >
        {body}
      </Link>
    );
  }

  return (
    <div data-testid={testId} className={classes}>
      {body}
    </div>
  );
};

/**
 * Shows `PlanBanner` only for a live paid membership (not trial / expired).
 * Used in the profile dropdown and feed left sidebar.
 */
export const ActivePlanBanner = ({
  profile,
  to = SUBSCRIPTION_PATH,
  onClick,
  size = 'compact',
  className = '',
}) => {
  if (!dropdownActivePlan(profile)) return null;
  return (
    <PlanBanner
      subscription={profile.subscription}
      to={to}
      onClick={onClick}
      size={size}
      className={className}
    />
  );
};

export default PlanBanner;
