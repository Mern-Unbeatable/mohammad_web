const DEFAULT_LABELS = {
  multiTierTitle: 'Choose your plan',
  singleTierTitle: 'Choose your billing cycle',
  multiTierSubtitle: 'Pick the plan that fits you. Upgrade or downgrade at any time.',
  singleTierSubtitle: 'One plan. Full access. Pick how you want to pay.',
};

/**
 * Page title, subtitle, and a warning when Stripe isn't configured. While the plans load the
 * text is kept (hidden) so the page doesn't flash the wrong title or shift when it arrives.
 */
const SubscriptionHeader = ({ paymentConfigured, multiTier = false, centered = false, loading = false, labels }) => {
  const text = { ...DEFAULT_LABELS, ...labels };
  return (
  <div className={centered ? 'text-center' : ''}>
    <h1
      aria-hidden={loading || undefined}
      className={`mt-5 text-[28px] font-bold leading-tight text-deep-blue sm:text-[34px] ${loading ? 'invisible' : ''}`}
    >
      {multiTier || loading ? text.multiTierTitle : text.singleTierTitle}
    </h1>
    <p aria-hidden={loading || undefined} className={`mt-2 text-[15px] text-[#64748B] ${loading ? 'invisible' : ''}`}>
      {multiTier || loading
        ? text.multiTierSubtitle
        : text.singleTierSubtitle}
    </p>

    {paymentConfigured ? null : (
      <p className="mt-3 text-[12px] text-[#DC2626]">
        Stripe is not configured on the server. Paid checkout is unavailable until Stripe keys
        and price IDs are set.
      </p>
    )}
  </div>
  );
};

export default SubscriptionHeader;
