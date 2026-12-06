import { describe, expect, it } from 'vitest';
import { toMemberPlanOptions, toPlanOptions, toTierTabs, resolveCycle } from '../utils/plans';

const legacy = (id, code, label) => ({ id, code, label, price: 19.99, period: 'month', available: true });
const entry = (code, id, tier, label, price, period, available = true) => ({
  code, id, family: 'MEMBER', tier, label, interval: period === 'year' ? 'YEARLY' : 'MONTHLY', price, currency: 'EUR', period, vat: null, available,
});

const PAYLOAD = {
  plans: [
    legacy('monthly', 'MEMBER_MONTHLY', 'Monthly'),
    { ...legacy('yearly', 'MEMBER_YEARLY', 'Yearly'), price: 239.88, period: 'year' },
  ],
  catalogue: [
    entry('MEMBER_MONTHLY', 'monthly', 'BASIC', 'Monthly', 19.99, 'month'),
    entry('MEMBER_YEARLY', 'yearly', 'BASIC', 'Yearly', 239.88, 'year'),
    entry('MEMBER_STANDARD_MONTHLY', 'standard-monthly', 'STANDARD', 'Standard', 29.99, 'month'),
    entry('MEMBER_PREMIUM_MONTHLY', 'premium-monthly', 'PREMIUM', 'Premium', 39.99, 'month', false),
  ],
};

describe('toMemberPlanOptions', () => {
  it('equals toPlanOptions when the backend lists a single tier', () => {
    const single = { ...PAYLOAD, catalogue: PAYLOAD.catalogue.slice(0, 2) };
    expect(toMemberPlanOptions(single)).toEqual(toPlanOptions(single));
    expect(toMemberPlanOptions({ plans: PAYLOAD.plans })).toEqual(toPlanOptions({ plans: PAYLOAD.plans }));
  });

  it('adds offered Standard and Premium plans, tier-labelled, in tier order', () => {
    const options = toMemberPlanOptions(PAYLOAD);
    expect(Object.keys(options)).toEqual(['monthly', 'yearly', 'standard-monthly']);
    expect(options.monthly).toMatchObject({ label: 'Basic Monthly', intervalLabel: 'Monthly', tier: 'BASIC', tierLabel: 'Basic' });
    expect(options['standard-monthly']).toMatchObject({
      code: 'MEMBER_STANDARD_MONTHLY',
      label: 'Standard',
      tier: 'STANDARD',
      price: '€29.99',
      fullPrice: '€29.99 / month',
      subscribeLabel: 'Subscribe — €29.99 / month',
    });
  });

  it('never offers a plan the backend marks unavailable', () => {
    expect(toMemberPlanOptions(PAYLOAD)['premium-monthly']).toBeUndefined();
  });
});

describe('toTierTabs', () => {
  it('is null without at least two listed tiers', () => {
    expect(toTierTabs({ plans: PAYLOAD.plans }, toPlanOptions({ plans: PAYLOAD.plans }))).toBeNull();
    expect(toTierTabs({ ...PAYLOAD, catalogue: PAYLOAD.catalogue.slice(0, 2) }, null)).toBeNull();
  });

  it('lists every tier, disabling the ones with no offered plan', () => {
    const tabs = toTierTabs(PAYLOAD, toMemberPlanOptions(PAYLOAD));
    expect(tabs.map((tab) => [tab.tier, tab.label, tab.price, tab.available, tab.defaultKey])).toEqual([
      ['BASIC', 'Basic', '€19.99', true, 'monthly'],
      ['STANDARD', 'Standard', '€29.99', true, 'standard-monthly'],
      ['PREMIUM', 'Premium', '€39.99', false, null],
    ]);
  });
});

describe('resolveCycle with a current plan key', () => {
  it("selects the member's own tier until the user chooses another", () => {
    const planOptions = toMemberPlanOptions(PAYLOAD);
    expect(
      resolveCycle({ chosen: null, subscriptionPlan: 'MONTHLY', planOptions, currentKey: 'standard-monthly' }),
    ).toBe('standard-monthly');
    expect(
      resolveCycle({ chosen: 'monthly', subscriptionPlan: 'MONTHLY', planOptions, currentKey: 'standard-monthly' }),
    ).toBe('monthly');
  });

  it('ignores a current key that is not offered', () => {
    expect(
      resolveCycle({ chosen: null, subscriptionPlan: 'MONTHLY', planOptions: toMemberPlanOptions(PAYLOAD), currentKey: 'premium-monthly' }),
    ).toBe('monthly');
  });
});
