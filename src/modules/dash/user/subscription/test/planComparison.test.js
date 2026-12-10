import { describe, expect, it } from 'vitest';
import { toPlanComparison, toUsageModel } from '@/features/dash/user/subscriptions';
import {
  grandfatheredLimitsNote,
  tierLimitLines,
  toComparisonRows,
  toPricingTiers,
  vatNote,
} from '../utils/plans';

const entry = (code, tier, price, period = 'month', extra = {}) => ({
  code, id: code.toLowerCase(), family: 'MEMBER', tier, label: tier, interval: period === 'year' ? 'YEARLY' : 'MONTHLY',
  price, currency: 'EUR', period, vat: 'EXCLUSIVE', vatRatePercent: 21, available: true, ...extra,
});

const PAYLOAD = {
  catalogue: [
    entry('MEMBER_MONTHLY', 'BASIC', 19.99, 'month', { priceInclVat: 24.19 }),
    entry('MEMBER_YEARLY', 'BASIC', 239.88, 'year', { vat: 'UNCONFIRMED', priceInclVat: null }),
    entry('MEMBER_STANDARD_MONTHLY', 'STANDARD', 29.99, 'month', { priceInclVat: 36.29, available: false }),
    entry('MEMBER_PREMIUM_MONTHLY', 'PREMIUM', 39.99, 'month', { priceInclVat: 48.39, available: false }),
  ],
  featureMatrix: [
    { key: 'feed.read', label: 'Read the professional feed', minimumTier: 'BASIC' },
    { key: 'recruitment.post', label: 'Post jobs', minimumTier: 'STANDARD' },
  ],
  usageLimits: { enforced: false, period: 'month', metrics: [] },
  tax: { automatic: true, ratePercent: 21 },
};

describe('toPlanComparison', () => {
  it('reads tax state, the feature matrix and no limits while they are off', () => {
    expect(toPlanComparison(PAYLOAD)).toEqual({
      taxCollected: true,
      vatRatePercent: 21,
      featureMatrix: PAYLOAD.featureMatrix.map((row) => ({ ...row, addonBelow: false })),
      usageLimits: [],
    });
  });

  it('keeps per-tier limits once enforced, with null meaning unlimited', () => {
    const comparison = toPlanComparison({
      ...PAYLOAD,
      usageLimits: {
        enforced: true,
        metrics: [{ key: 'recruitment.jobs', label: 'Job posts per month', feature: 'recruitment.post', limits: { BASIC: 2, STANDARD: 10, PREMIUM: null } }],
      },
    });
    expect(comparison.usageLimits[0].limits).toEqual({ BASIC: 2, STANDARD: 10, PREMIUM: null });
    expect(comparison.usageLimits[0].period).toBe('month');
  });

  it('treats an older payload as having nothing to compare', () => {
    expect(toPlanComparison({})).toEqual({ taxCollected: false, vatRatePercent: null, featureMatrix: [], usageLimits: [] });
  });
});

describe('vatNote', () => {
  const comparison = toPlanComparison(PAYLOAD);

  it('shows the VAT-inclusive price when Stripe Tax adds VAT', () => {
    expect(vatNote(PAYLOAD.catalogue[0], comparison)).toBe('Excl. VAT · €24.19 incl. 21% VAT');
  });

  it('shows nothing while Stripe Tax is off, since Checkout would charge the listed price', () => {
    expect(vatNote(PAYLOAD.catalogue[0], { ...comparison, taxCollected: false })).toBeNull();
  });

  it('shows nothing for a plan whose VAT basis is not confirmed', () => {
    expect(vatNote(PAYLOAD.catalogue[1], comparison)).toBeNull();
  });
});

describe('toPricingTiers', () => {
  it('lists one monthly card per tier in order, with the yearly price only where it is on sale', () => {
    const tiers = toPricingTiers(PAYLOAD, toPlanComparison(PAYLOAD));
    expect(tiers.map((tier) => [tier.tier, tier.price, tier.yearlyPrice, tier.available])).toEqual([
      ['BASIC', '€19.99', '€239.88', true],
      ['STANDARD', '€29.99', null, false],
      ['PREMIUM', '€39.99', null, false],
    ]);
    expect(tiers[2].vatNote).toBe('Excl. VAT · €48.39 incl. 21% VAT');
  });

  it('adds each tier its own yearly price', () => {
    const payload = {
      ...PAYLOAD,
      catalogue: [
        ...PAYLOAD.catalogue,
        entry('MEMBER_STANDARD_YEARLY', 'STANDARD', 359.88, 'year'),
        entry('MEMBER_PREMIUM_YEARLY', 'PREMIUM', 479.88, 'year', { available: false }),
      ],
    };
    expect(toPricingTiers(payload, toPlanComparison(payload)).map((tier) => tier.yearlyPrice)).toEqual([
      '€239.88',
      '€359.88',
      null,
    ]);
  });
});

describe('toComparisonRows', () => {
  const tiers = ['BASIC', 'STANDARD', 'PREMIUM'];

  it('marks a feature included from its minimum tier upwards', () => {
    const rows = toComparisonRows(toPlanComparison(PAYLOAD), tiers);
    expect(rows.find((row) => row.key === 'feed.read').cells).toEqual({ BASIC: true, STANDARD: true, PREMIUM: true });
    expect(rows.find((row) => row.key === 'recruitment.post').cells).toEqual({ BASIC: false, STANDARD: true, PREMIUM: true });
  });

  it('shows a limit only where the tier includes the feature', () => {
    const comparison = toPlanComparison({
      ...PAYLOAD,
      usageLimits: {
        enforced: true,
        metrics: [{ key: 'recruitment.jobs', label: 'Job posts per month', feature: 'recruitment.post', limits: { BASIC: 2, STANDARD: 10 } }],
      },
    });
    const row = toComparisonRows(comparison, tiers).find((item) => item.kind === 'limit');
    expect(row.cells).toEqual({ BASIC: false, STANDARD: 10, PREMIUM: null });
  });
});

describe('toUsageModel', () => {
  it('is empty while limits are off', () => {
    expect(toUsageModel({ enforced: false, metrics: [] })).toEqual({ enforced: false, tier: null, resetsAt: null, metrics: [] });
    expect(toUsageModel(undefined).enforced).toBe(false);
  });

  it('keeps only capped metrics with used and remaining counts', () => {
    const usage = toUsageModel({
      enforced: true,
      tier: 'STANDARD',
      resetsAt: '2027-01-01T00:00:00.000Z',
      metrics: [
        { key: 'feed.posts', label: 'Feed posts per month', limit: 30, used: 30, remaining: 0 },
        { key: 'feed.comments', label: 'Feed comments per month', limit: null, used: null, remaining: null },
      ],
    });
    expect(usage).toEqual({
      enforced: true,
      tier: 'STANDARD',
      resetsAt: '2027-01-01T00:00:00.000Z',
      metrics: [{ key: 'feed.posts', label: 'Feed posts per month', limit: 30, used: 30, remaining: 0 }],
    });
  });
});

describe('tierLimitLines', () => {
  const comparison = toPlanComparison({
    ...PAYLOAD,
    usageLimits: {
      enforced: true,
      metrics: [
        { key: 'marketplace.listings', label: 'Marketplace listings created per month', feature: 'marketplace.sell', limits: { BASIC: 5, STANDARD: 20, PREMIUM: null } },
      ],
    },
  });

  it("lists the selected tier's monthly allowances", () => {
    expect(tierLimitLines(comparison, 'BASIC')).toEqual(['Marketplace listings created per month: up to 5']);
    expect(tierLimitLines(comparison, 'STANDARD')).toEqual(['Marketplace listings created per month: up to 20']);
    expect(tierLimitLines(comparison, 'PREMIUM')).toEqual(['Marketplace listings created per month: unlimited']);
  });

  it('adds nothing while limits are off or without a tier', () => {
    expect(tierLimitLines(toPlanComparison(PAYLOAD), 'BASIC')).toEqual([]);
    expect(tierLimitLines(comparison, null)).toEqual([]);
  });
});

describe('grandfatheredLimitsNote', () => {
  it('explains Standard limits on a grandfathered Basic plan', () => {
    expect(grandfatheredLimitsNote('STANDARD', 'BASIC')).toBe(
      'As a member from before monthly limits started, your Basic plan keeps Standard limits.',
    );
  });

  it('says nothing when the limits match the plan', () => {
    expect(grandfatheredLimitsNote('BASIC', 'BASIC')).toBeNull();
    expect(grandfatheredLimitsNote(null, 'BASIC')).toBeNull();
  });
});
