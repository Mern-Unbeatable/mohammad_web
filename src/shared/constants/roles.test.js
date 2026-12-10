import { describe, expect, it } from 'vitest';
import {
  isSubscriptionActive,
  memberHomePath,
  MEMBER_SUBSCRIPTION_PATH,
  ROLE_HOME_PATH,
} from './roles';

describe('isSubscriptionActive', () => {
  it('is false without a subscription', () => {
    expect(isSubscriptionActive(null)).toBe(false);
    expect(isSubscriptionActive(undefined)).toBe(false);
  });

  it('follows isActive when present', () => {
    expect(isSubscriptionActive({ status: 'EXPIRED', isActive: false })).toBe(false);
    expect(isSubscriptionActive({ status: 'CANCELLED', isActive: true })).toBe(true);
  });

  it('falls back to ACTIVE / TRIAL status', () => {
    expect(isSubscriptionActive({ status: 'TRIAL' })).toBe(true);
    expect(isSubscriptionActive({ status: 'ACTIVE' })).toBe(true);
    expect(isSubscriptionActive({ status: 'PAST_DUE' })).toBe(false);
  });
});

describe('memberHomePath', () => {
  it('sends active members to the feed', () => {
    expect(memberHomePath({ status: 'ACTIVE', isActive: true })).toBe(ROLE_HOME_PATH.USER);
    expect(memberHomePath({ status: 'TRIAL', isActive: true })).toBe('/feed');
  });

  it('sends inactive members to the subscription page', () => {
    expect(memberHomePath({ status: 'EXPIRED', isActive: false })).toBe(MEMBER_SUBSCRIPTION_PATH);
    expect(memberHomePath(null)).toBe('/subscription');
  });
});
