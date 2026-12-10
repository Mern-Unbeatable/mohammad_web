import { describe, expect, it } from 'vitest';
import {
  planFeatures,
  resolveCycle,
  subscriptionCycle,
  toApiPlan,
  toPlanOptions,
  toSubscribeSelection,
} from '../utils/plans';

const legacyPlan = (id, code, available = true) => ({ id, code, label: id, price: 10, period: 'month', available });

describe('toPlanOptions', () => {
  it('keys offered plans by cycle and keeps the backend code', () => {
    const options = toPlanOptions({
      plans: [legacyPlan('monthly', 'MEMBER_MONTHLY'), legacyPlan('yearly', 'MEMBER_YEARLY')],
    });
    expect(Object.keys(options)).toEqual(['monthly', 'yearly']);
    expect(options.yearly).toMatchObject({ code: 'MEMBER_YEARLY', available: true });
  });

  it('hides plans the backend marks unavailable', () => {
    const options = toPlanOptions({
      plans: [legacyPlan('monthly', 'MEMBER_MONTHLY'), legacyPlan('yearly', 'MEMBER_YEARLY', false)],
    });
    expect(Object.keys(options)).toEqual(['monthly']);
  });

  it('follows the catalogue when present (e.g. no Stripe price configured)', () => {
    const options = toPlanOptions({
      plans: [legacyPlan('monthly', 'MEMBER_MONTHLY'), legacyPlan('yearly', 'MEMBER_YEARLY')],
      catalogue: [
        { code: 'MEMBER_MONTHLY', available: true },
        { code: 'MEMBER_YEARLY', available: false },
      ],
    });
    expect(Object.keys(options)).toEqual(['monthly']);
  });

  it('keeps older payloads without codes or availability', () => {
    expect(Object.keys(toPlanOptions({ plans: [{ id: 'MONTHLY', price: 10 }] }))).toEqual(['monthly']);
  });

  it('returns null when nothing is offered', () => {
    expect(toPlanOptions({ plans: [legacyPlan('monthly', 'MEMBER_MONTHLY', false)] })).toBeNull();
    expect(toPlanOptions(null)).toBeNull();
  });
});

describe('toSubscribeSelection', () => {
  it('prefers the catalogue plan code', () => {
    expect(toSubscribeSelection({ code: 'MEMBER_YEARLY' }, 'yearly')).toEqual({ planCode: 'MEMBER_YEARLY' });
  });

  it('falls back to the legacy interval', () => {
    expect(toSubscribeSelection({ code: null }, 'monthly')).toEqual({ plan: 'MONTHLY' });
    expect(toSubscribeSelection(undefined, 'yearly')).toEqual({ plan: 'YEARLY' });
  });
});

const options = (...keys) => Object.fromEntries(keys.map((key) => [key, { id: key }]));

describe('resolveCycle', () => {
  it('defaults to monthly', () => {
    expect(resolveCycle({ chosen: null, subscriptionPlan: null, planOptions: null })).toBe('monthly');
  });

  it("follows the member's plan until the user picks one", () => {
    const planOptions = options('monthly', 'yearly');
    expect(resolveCycle({ chosen: null, subscriptionPlan: 'YEARLY', planOptions })).toBe('yearly');
    expect(resolveCycle({ chosen: 'monthly', subscriptionPlan: 'YEARLY', planOptions })).toBe(
      'monthly',
    );
  });

  it('falls back to the first offered plan', () => {
    expect(
      resolveCycle({ chosen: null, subscriptionPlan: null, planOptions: options('yearly') }),
    ).toBe('yearly');
  });
});

describe('plan helpers', () => {
  it('only maps monthly and yearly plans to a cycle', () => {
    expect(subscriptionCycle('MONTHLY')).toBe('monthly');
    expect(subscriptionCycle('LIFETIME')).toBeNull();
    expect(subscriptionCycle(undefined)).toBeNull();
  });

  it('maps cycles to API plans', () => {
    expect(toApiPlan('yearly')).toBe('YEARLY');
    expect(toApiPlan('weekly')).toBe('WEEKLY');
  });

  it('prefers the shared feature list', () => {
    expect(planFeatures({ features: ['a'] }, { features: ['b'] })).toEqual(['a']);
    expect(planFeatures({}, { features: ['b'] })).toEqual(['b']);
    expect(planFeatures(null, null)).toEqual([]);
  });
});
