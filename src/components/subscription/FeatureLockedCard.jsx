import SubscriptionLimitCard from './SubscriptionLimitCard';

/**
 * Subscription-required / upgrade-required screen for a denied feature.
 * `copy` comes from `useFeatureAccess(...).copy` (or `getDenialCopy`).
 */
const FeatureLockedCard = ({ copy, className = '' }) => {
  if (!copy) return null;
  return (
    <SubscriptionLimitCard
      title={copy.title}
      message={copy.message}
      ctaLabel={copy.ctaLabel}
      pricingPath={copy.ctaPath}
      className={className}
    />
  );
};

export default FeatureLockedCard;
