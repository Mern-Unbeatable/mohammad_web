import { describe, expect, it } from 'vitest';
import {
  canonicalPlanParams,
  planKeyForTier,
  planKeyFromParams,
  readPlanParams,
  subscriptionPlanLink,
  toMemberPlanOptions,
  toPlanOptions,
  withPlanParams,
} from '../utils/plans';

const entry = (code, id, tier, price, period) => ({
  code, id, family: 'MEMBER', tier, label: id, interval: period === 'year' ? 'YEARLY' : 'MONTHLY', price, currency: 'EUR', period, vat: null, available: true,
});

const PAYLOAD = {
  plans: [
    { id: 'monthly', code: 'MEMBER_MONTHLY', label: 'Monthly', price: 19.99, period: 'month', available: true },
    { id: 'yearly', code: 'MEMBER_YEARLY', label: 'Yearly', price: 239.88, period: 'year', available: true },
  ],
  catalogue: [
    entry('MEMBER_MONTHLY', 'monthly', 'BASIC', 19.99, 'month'),
    entry('MEMBER_YEARLY', 'yearly', 'BASIC', 239.88, 'year'),
    entry('MEMBER_STANDARD_MONTHLY', 'standard-monthly', 'STANDARD', 29.99, 'month'),
    entry('MEMBER_STANDARD_YEARLY', 'standard-yearly', 'STANDARD', 359.88, 'year'),
    entry('MEMBER_PREMIUM_MONTHLY', 'premium-monthly', 'PREMIUM', 39.99, 'month'),
  ],
};
const options = toMemberPlanOptions(PAYLOAD);

describe('planKeyFromParams', () => {
  it('selects the tier and interval a link names', () => {
    expect(planKeyFromParams(options, { plan: 'standard', billing: 'yearly' })).toBe('standard-yearly');
    expect(planKeyFromParams(options, { plan: 'STANDARD', billing: 'Monthly' })).toBe('standard-monthly');
    expect(planKeyFromParams(options, { plan: 'basic', billing: 'yearly' })).toBe('yearly');
  });

  it("opens a tier on the member's own plan when it is in that tier, else on its first plan", () => {
    expect(planKeyFromParams(options, { plan: 'standard' })).toBe('standard-monthly');
    expect(planKeyFromParams(options, { plan: 'standard' }, 'standard-yearly')).toBe('standard-yearly');
    expect(planKeyFromParams(options, { plan: 'premium' }, 'standard-yearly')).toBe('premium-monthly');
  });

  it("keeps the member's tier when only the interval is given", () => {
    expect(planKeyFromParams(options, { billing: 'yearly' })).toBe('yearly');
    expect(planKeyFromParams(options, { billing: 'yearly' }, 'standard-monthly')).toBe('standard-yearly');
  });

  it("falls back to the tier's first plan when it is not sold at that interval", () => {
    expect(planKeyFromParams(options, { plan: 'premium', billing: 'yearly' })).toBe('premium-monthly');
    expect(planKeyFromParams(options, { billing: 'yearly' }, 'premium-monthly')).toBeNull();
  });

  it('ignores missing, unknown and unsold selections', () => {
    expect(planKeyFromParams(options, {})).toBeNull();
    expect(planKeyFromParams(options, { plan: 'gold', billing: 'weekly' })).toBeNull();
    expect(planKeyFromParams(options, { plan: 'gold', billing: 'yearly' })).toBe('yearly');
    expect(planKeyFromParams(null, { plan: 'standard' })).toBeNull();
    const single = toPlanOptions({ plans: PAYLOAD.plans });
    expect(planKeyFromParams(single, { plan: 'standard' })).toBeNull();
    expect(planKeyFromParams(single, { billing: 'yearly' })).toBe('yearly');
  });
});

describe('planKeyForTier', () => {
  it('keeps the interval on screen when the new tier sells it', () => {
    expect(planKeyForTier(options, 'STANDARD', 'year')).toBe('standard-yearly');
    expect(planKeyForTier(options, 'BASIC', 'month', 'yearly')).toBe('monthly');
  });

  it("otherwise opens the member's own plan in that tier, else the tier's first plan", () => {
    expect(planKeyForTier(options, 'PREMIUM', 'year')).toBe('premium-monthly');
    expect(planKeyForTier(options, 'STANDARD', 'week', 'standard-yearly')).toBe('standard-yearly');
    expect(planKeyForTier(options, 'GOLD', 'month')).toBeNull();
    expect(planKeyForTier(null, 'BASIC', 'month')).toBeNull();
  });
});

describe('withPlanParams', () => {
  it('writes the tier and interval and keeps unrelated params', () => {
    const next = withPlanParams(new URLSearchParams('plan=basic&billing=monthly&ref=mail'), options['standard-yearly']);
    expect(next.toString()).toBe('ref=mail&plan=standard&billing=yearly');
    expect(readPlanParams(next)).toEqual({ plan: 'standard', billing: 'yearly' });
  });

  it('writes only the interval when the page shows no tiers', () => {
    const single = toPlanOptions({ plans: PAYLOAD.plans });
    expect(withPlanParams(new URLSearchParams(), single.yearly).toString()).toBe('billing=yearly');
  });

  it('clears the selection when there is no plan', () => {
    expect(withPlanParams(new URLSearchParams('plan=standard&billing=yearly'), undefined).toString()).toBe('');
  });

  it('round-trips every offered plan', () => {
    for (const [key, option] of Object.entries(options)) {
      expect(planKeyFromParams(options, readPlanParams(withPlanParams(new URLSearchParams(), option)))).toBe(key);
    }
  });
});

describe('card layout URLs (billing only)', () => {
  it('writes only the interval when tiers are shown as cards', () => {
    expect(withPlanParams(new URLSearchParams('plan=basic'), options['standard-yearly'], { tier: false }).toString()).toBe(
      'billing=yearly',
    );
  });

  it('rewrites a plan in the URL to billing only, keeping other params', () => {
    expect(canonicalPlanParams(new URLSearchParams('plan=basic&billing=monthly'), options.monthly, { tier: false }).toString()).toBe(
      'billing=monthly',
    );
    expect(canonicalPlanParams(new URLSearchParams('layout=x&plan=premium&billing=yearly'), options['standard-yearly'], { tier: false }).toString()).toBe(
      'layout=x&billing=yearly',
    );
  });

  it('leaves billing-only URLs alone and still writes plan in the classic layout', () => {
    expect(canonicalPlanParams(new URLSearchParams('billing=monthly'), options.monthly, { tier: false })).toBeNull();
    expect(canonicalPlanParams(new URLSearchParams('plan=basic&billing=monthly'), options.monthly)).toBeNull();
    expect(canonicalPlanParams(new URLSearchParams('plan=gold'), options.monthly).toString()).toBe('plan=basic&billing=monthly');
  });
});

describe('subscriptionPlanLink', () => {
  it('links to a tier, an interval, or the bare page', () => {
    expect(subscriptionPlanLink('/subscription', 'STANDARD')).toBe('/subscription?plan=standard');
    expect(subscriptionPlanLink('/subscription', 'PREMIUM', 'year')).toBe('/subscription?plan=premium&billing=yearly');
    expect(subscriptionPlanLink('/subscription', null, 'year')).toBe('/subscription?billing=yearly');
    expect(subscriptionPlanLink('/subscription')).toBe('/subscription');
  });
});
