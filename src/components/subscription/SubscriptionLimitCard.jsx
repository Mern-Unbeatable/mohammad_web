import { Lock, Sparkles, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router';
import { PRICING_PATH } from '@/shared/constants/subscriptionAccess';

/**
 * Reusable "Subscription Limit Reached" card.
 *
 * - Pass `max` (and optionally `current`/`unit`) to render a usage progress bar.
 * - Omit `max` for plan-access locks (no numeric quota).
 * - Pass `onDismiss` to show a secondary "Maybe later" action.
 */
const SubscriptionLimitCard = ({
  title = 'You’ve hit your plan’s limit',
  message = 'Upgrade to keep using this feature without interruption — and unlock everything your plan is missing.',
  current,
  max,
  unit = '',
  pricingPath = PRICING_PATH,
  ctaLabel = 'See upgrade options',
  dismissLabel = 'Maybe later',
  onViewPricing,
  onDismiss,
  footnote = 'Cancel or change plans anytime.',
  className = '',
}) => {
  const navigate = useNavigate();
  const hasQuota = max !== undefined && max !== null && max !== '';
  const used = hasQuota ? Math.min(Number(current ?? max), Number(max)) : 0;
  const percent = hasQuota && Number(max) > 0 ? Math.round((used / Number(max)) * 100) : 0;
  const atLimit = hasQuota && used >= Number(max);

  const handleViewPricing = () =>
    onViewPricing ? onViewPricing() : navigate(pricingPath);

  const handleDismiss = () => {
    if (onDismiss) onDismiss();
  };

  return (
    <section
      role="region"
      aria-labelledby="subscription-limit-title"
      className={`mx-auto flex w-full max-w-lg flex-col rounded-2xl border border-[#E4E7EC] bg-white p-6 text-center sm:p-8 ${className}`.trim()}
    >
      {/* Icon badge */}
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FEF2F2] to-[#FEE4E2] ring-1 ring-[#FECDCA]">
        <Lock className="h-7 w-7 text-[#DC2626]" aria-hidden="true" strokeWidth={2.25} />
      </div>

      {/* Title & message */}
      <h2
        id="subscription-limit-title"
        className="mt-5 text-[20px] font-bold leading-tight text-deep-blue sm:text-[22px]"
      >
        {title}
      </h2>
      <p className="mt-2 text-[14px] leading-relaxed text-[#475467]">{message}</p>

      {/* Usage progress */}
      {hasQuota ? (
        <div className="mt-5 w-full" aria-live="polite">
          <div className="flex items-baseline justify-between text-[13px]">
            <span className="font-medium text-[#475467]">
              {unit ? `${unit} used` : 'Usage'}
            </span>
            <span className="font-semibold text-deep-blue tabular-nums">
              {used} <span className="text-[#98A2B3]">/ {max}</span>
            </span>
          </div>
          <div
            className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#F3F4F6]"
            role="progressbar"
            aria-valuenow={used}
            aria-valuemin={0}
            aria-valuemax={Number(max)}
            aria-label="Plan usage"
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                atLimit ? 'bg-[#DC2626]' : 'bg-primary'
              }`}
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      ) : null}

      {/* Primary CTA */}
      <button
        type="button"
        onClick={handleViewPricing}
        className="group mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-[14px] font-semibold text-white shadow-sm transition-all hover:bg-[#066BB0] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2"
      >
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        {ctaLabel}
        <ArrowRight
          className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </button>

      {/* Secondary action */}
      {onDismiss ? (
        <button
          type="button"
          onClick={handleDismiss}
          className="mt-2 inline-flex w-full items-center justify-center rounded-xl px-4 py-2.5 text-[13px] font-medium text-[#475467] transition-colors hover:bg-[#F9FAFB] hover:text-deep-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
        >
          {dismissLabel}
        </button>
      ) : null}

      {/* Trust footnote */}
      {footnote ? (
        <p className="mt-3 text-[12px] text-[#98A2B3]">{footnote}</p>
      ) : null}
    </section>
  );
};

export default SubscriptionLimitCard;