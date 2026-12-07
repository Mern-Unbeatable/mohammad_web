import { describe, expect, it } from 'vitest';
import { getDenialCopy } from '@/shared/constants/subscriptionDenials';
import { DENIAL_CODES, SUBSCRIPTION_ERROR_CODES } from '@/features/dash/user/subscriptions/entitlementCatalog';

describe('usage limit denial', () => {
  it('is a known denial code the app can recognise from a backend 403', () => {
    expect(DENIAL_CODES.USAGE_LIMIT_REACHED).toBe('USAGE_LIMIT_REACHED');
    expect(Object.values(SUBSCRIPTION_ERROR_CODES)).toContain('USAGE_LIMIT_REACHED');
  });

  it('explains the monthly allowance and points to the plans', () => {
    expect(getDenialCopy('USAGE_LIMIT_REACHED')).toMatchObject({
      code: 'USAGE_LIMIT_REACHED',
      title: 'Monthly limit reached',
      ctaLabel: 'View Plans',
    });
    expect(getDenialCopy('USAGE_LIMIT_REACHED').message).toContain('renews at the start of next month');
  });

  it('leaves the existing denials unchanged', () => {
    expect(getDenialCopy('PLAN_UPGRADE_REQUIRED').title).toBe('Upgrade required');
    expect(getDenialCopy('SUPPLIER_PLAN_REQUIRED').title).toBe('Supplier plan required');
    expect(getDenialCopy(undefined).title).toBe('Subscription required');
  });
});
