/**
 * Frontend marketing catalogue and comparison for /pricing and /subscription.
 * Used so the plan cards and comparison table match the product table even
 * when the API has not published Standard / Premium (or a marketing matrix).
 */

const entry = (code, id, tier, label, price, period) => ({
  code,
  id,
  family: 'MEMBER',
  tier,
  label,
  interval: period === 'year' ? 'YEARLY' : 'MONTHLY',
  price,
  currency: 'EUR',
  period,
  vat: null,
  available: true,
});

/** Feature matrix backing plan cards / panels (same content as the table). */
export const DEMO_FEATURE_MATRIX = [
  { key: 'feed.professional', label: 'Professional Feed', minimumTier: 'BASIC' },
  { key: 'feed.participate', label: 'Posts & Comments', minimumTier: 'BASIC' },
  { key: 'messaging.connections', label: 'Connections & Messaging', minimumTier: 'BASIC' },
  { key: 'surplus.use', label: 'Surplus Post & Claim', minimumTier: 'BASIC' },
  { key: 'recruitment.browse', label: 'Browse & Apply for Jobs', minimumTier: 'BASIC' },
  { key: 'events.training', label: 'Events & Training', minimumTier: 'BASIC' },
  { key: 'marketplace.browse', label: 'Marketplace Browsing & Buying', minimumTier: 'BASIC' },
  { key: 'company.page', label: 'Company Page', minimumTier: 'STANDARD' },
  { key: 'profile.verified', label: 'Verified Badge', minimumTier: 'STANDARD' },
  {
    key: 'featured.placement',
    label: 'Featured Placement',
    minimumTier: 'PREMIUM',
    addonBelow: true,
  },
  { key: 'analytics.use', label: 'Analytics', minimumTier: 'PREMIUM' },
];

export const DEMO_USAGE_LIMITS = {
  enforced: true,
  period: 'month',
  metrics: [
    {
      key: 'recruitment.jobs',
      label: 'Active Job Posts',
      feature: 'company.page',
      period: 'month',
      limits: { BASIC: 0, STANDARD: 2, PREMIUM: 5 },
    },
    {
      key: 'marketplace.listings',
      label: 'Active Marketplace Listings',
      feature: 'marketplace.browse',
      period: 'month',
      limits: { BASIC: 3, STANDARD: 10, PREMIUM: null },
    },
    {
      key: 'sponsored.posts',
      label: 'Sponsored Posts / Month',
      feature: null,
      period: 'month',
      limits: { BASIC: 0, STANDARD: 0, PREMIUM: 2 },
    },
    {
      key: 'sponsored.blog',
      label: 'Sponsored Blog Interview / Year',
      feature: null,
      period: 'year',
      limits: { BASIC: 0, STANDARD: 0, PREMIUM: 1 },
    },
  ],
};

export const DEMO_MEMBER_PLANS = Object.freeze({
  paymentConfigured: true,
  trialDays: 365,
  plans: [
    { id: 'monthly', code: 'MEMBER_MONTHLY', label: 'Monthly', price: 19.99, period: 'month', available: true },
    { id: 'yearly', code: 'MEMBER_YEARLY', label: 'Yearly', price: 239.88, period: 'year', available: true },
  ],
  catalogue: [
    entry('MEMBER_MONTHLY', 'monthly', 'BASIC', 'Basic Monthly', 19.99, 'month'),
    entry('MEMBER_YEARLY', 'yearly', 'BASIC', 'Basic Yearly', 239.88, 'year'),
    entry('MEMBER_STANDARD_MONTHLY', 'standard-monthly', 'STANDARD', 'Standard Monthly', 29.99, 'month'),
    entry('MEMBER_STANDARD_YEARLY', 'standard-yearly', 'STANDARD', 'Standard Yearly', 359.88, 'year'),
    entry('MEMBER_PREMIUM_MONTHLY', 'premium-monthly', 'PREMIUM', 'Premium Monthly', 39.99, 'month'),
    entry('MEMBER_PREMIUM_YEARLY', 'premium-yearly', 'PREMIUM', 'Premium Yearly', 479.88, 'year'),
  ],
  features: [
    'Professional feed, messaging and marketplace access',
    'Cancel or change plans anytime',
  ],
  featureMatrix: DEMO_FEATURE_MATRIX,
  usageLimits: DEMO_USAGE_LIMITS,
});

const TIER_DEFAULTS = ['BASIC', 'STANDARD', 'PREMIUM'];

/**
 * Exact marketing comparison table (row order + cell values) for /pricing.
 * `true` = Included, `false` = Not included, `'addon'` = Paid add-on,
 * number / `null` = limit / Unlimited.
 */
export const marketingComparisonRows = (tiers = TIER_DEFAULTS) => {
  const cells = (values) => Object.fromEntries(tiers.map((tier) => [tier, values[tier]]));

  return [
    { key: 'feed.professional', label: 'Professional Feed', kind: 'feature', cells: cells({ BASIC: true, STANDARD: true, PREMIUM: true }) },
    { key: 'feed.participate', label: 'Posts & Comments', kind: 'feature', cells: cells({ BASIC: true, STANDARD: true, PREMIUM: true }) },
    { key: 'messaging.connections', label: 'Connections & Messaging', kind: 'feature', cells: cells({ BASIC: true, STANDARD: true, PREMIUM: true }) },
    { key: 'surplus.use', label: 'Surplus Post & Claim', kind: 'feature', cells: cells({ BASIC: true, STANDARD: true, PREMIUM: true }) },
    { key: 'recruitment.browse', label: 'Browse & Apply for Jobs', kind: 'feature', cells: cells({ BASIC: true, STANDARD: true, PREMIUM: true }) },
    { key: 'events.training', label: 'Events & Training', kind: 'feature', cells: cells({ BASIC: true, STANDARD: true, PREMIUM: true }) },
    { key: 'marketplace.browse', label: 'Marketplace Browsing & Buying', kind: 'feature', cells: cells({ BASIC: true, STANDARD: true, PREMIUM: true }) },
    { key: 'company.page', label: 'Company Page', kind: 'feature', cells: cells({ BASIC: false, STANDARD: true, PREMIUM: true }) },
    { key: 'profile.verified', label: 'Verified Badge', kind: 'feature', cells: cells({ BASIC: false, STANDARD: true, PREMIUM: true }) },
    {
      key: 'recruitment.jobs',
      label: 'Active Job Posts',
      kind: 'limit',
      period: 'month',
      cells: cells({ BASIC: false, STANDARD: 2, PREMIUM: 5 }),
    },
    {
      key: 'marketplace.listings',
      label: 'Active Marketplace Listings',
      kind: 'limit',
      period: 'month',
      cells: cells({ BASIC: 3, STANDARD: 10, PREMIUM: null }),
    },
    {
      key: 'sponsored.posts',
      label: 'Sponsored Posts / Month',
      kind: 'limit',
      period: 'month',
      cells: cells({ BASIC: false, STANDARD: false, PREMIUM: 2 }),
    },
    {
      key: 'featured.placement',
      label: 'Featured Placement',
      kind: 'feature',
      cells: cells({ BASIC: 'addon', STANDARD: 'addon', PREMIUM: true }),
    },
    { key: 'analytics.use', label: 'Analytics', kind: 'feature', cells: cells({ BASIC: false, STANDARD: false, PREMIUM: true }) },
    {
      key: 'sponsored.blog',
      label: 'Sponsored Blog Interview / Year',
      kind: 'limit',
      period: 'year',
      cells: cells({ BASIC: false, STANDARD: false, PREMIUM: 1 }),
    },
  ];
};

/**
 * Prefer live multi-tier prices when published; always use the marketing
 * feature / limit comparison so /pricing matches the product table.
 */
export const plansForDisplay = (plans) => {
  const catalogue = Array.isArray(plans?.catalogue) ? plans.catalogue : [];
  const memberTiers = new Set(
    catalogue
      .filter((entry) => !entry.family || entry.family === 'MEMBER')
      .map((entry) => String(entry.tier || 'BASIC').toUpperCase()),
  );

  const base =
    memberTiers.size >= 2
      ? plans
      : {
          ...DEMO_MEMBER_PLANS,
          paymentConfigured: plans ? plans.paymentConfigured !== false : true,
          trialDays: Number.isInteger(plans?.trialDays) ? plans.trialDays : DEMO_MEMBER_PLANS.trialDays,
        };

  return {
    ...base,
    featureMatrix: DEMO_FEATURE_MATRIX,
    usageLimits: DEMO_USAGE_LIMITS,
  };
};
