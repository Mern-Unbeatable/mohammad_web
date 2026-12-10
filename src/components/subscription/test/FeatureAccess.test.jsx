import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('react-hot-toast', () => {
  const toast = { error: vi.fn(), success: vi.fn() };
  return { toast, default: toast };
});

import { toast } from 'react-hot-toast';
import { FEATURES } from '@/features/dash/user/subscriptions';
import { getDenialCopy } from '@/shared/constants/subscriptionDenials';
import { useFeatureDenialHandler, useFeatureGuard } from '@/shared/hooks/useFeatureGuard';
import {
  ENTITLEMENT_PAYLOADS,
  featureDenialError,
} from '@/features/dash/user/subscriptions/test/fixtures';
import FeatureGate from '../FeatureGate';
import { makeAccessStore, renderWithAccess } from './renderWithAccess';

afterEach(() => vi.clearAllMocks());

const renderFeature = (props, access) =>
  renderWithAccess(
    <FeatureGate feature={FEATURES.MARKETPLACE_SELL} {...props}>
      <button type="button">Create listing</button>
    </FeatureGate>,
    access,
  );

describe('getDenialCopy', () => {
  it('explains each backend denial code', () => {
    expect(getDenialCopy('PLAN_UPGRADE_REQUIRED').title).toBe('Upgrade required');
    expect(getDenialCopy('SUPPLIER_PLAN_REQUIRED').title).toBe('Supplier plan required');
    expect(getDenialCopy('SUBSCRIPTION_REQUIRED').title).toBe('Subscription required');
  });

  it('refines subscription-required by status', () => {
    expect(getDenialCopy('SUBSCRIPTION_REQUIRED', { status: 'PAST_DUE' })).toMatchObject({
      title: 'Payment issue',
      ctaLabel: 'Manage Subscription',
    });
    expect(getDenialCopy('SUBSCRIPTION_REQUIRED', { status: 'EXPIRED' }).title).toBe(
      'Your free year has expired.',
    );
    expect(getDenialCopy('SUBSCRIPTION_REQUIRED', { status: 'expired', planCode: 'MEMBER_YEARLY' }).title).toBe(
      'Your membership has expired.',
    );
  });

  it('treats an unknown or missing code as subscription-required and links to plans', () => {
    expect(getDenialCopy(undefined)).toMatchObject({ code: 'SUBSCRIPTION_REQUIRED', ctaPath: '/subscription' });
  });
});

describe('FeatureGate', () => {
  it('renders the action when the backend allows it', () => {
    expect(renderFeature({}, { payload: ENTITLEMENT_PAYLOADS.paid })).toContain('Create listing');
  });

  it('renders the action while access is loading or unavailable', () => {
    expect(renderFeature({}, { loading: true })).toContain('Create listing');
    expect(renderFeature({}, { error: { message: 'x', code: null, status: 500 } })).toContain('Create listing');
  });

  it('shows the locked card by default when denied', () => {
    const html = renderFeature({}, { payload: ENTITLEMENT_PAYLOADS.upgrade });
    expect(html).toContain('Upgrade required');
    expect(html).not.toContain('Create listing');
  });

  it('can hide the action or render a custom fallback', () => {
    expect(renderFeature({ fallback: 'hidden' }, { payload: ENTITLEMENT_PAYLOADS.noSubscription })).toBe('');
    expect(
      renderFeature({ fallback: <span>LOCKED</span> }, { payload: ENTITLEMENT_PAYLOADS.noSubscription }),
    ).toBe('<span>LOCKED</span>');
    expect(
      renderFeature(
        { fallback: (access) => <span>{access.code}</span> },
        { payload: ENTITLEMENT_PAYLOADS.pastDue },
      ),
    ).toBe('<span>SUBSCRIPTION_REQUIRED</span>');
  });
});

const captureHook = (useHook, access) => {
  const result = {};
  const Probe = () => {
    Object.assign(result, { value: useHook() });
    return null;
  };
  renderWithAccess(<Probe />, access);
  return result.value;
};

describe('useFeatureGuard', () => {
  it('runs the action when allowed', () => {
    const action = vi.fn(() => 'done');
    const { guard } = captureHook(() => useFeatureGuard(FEATURES.SEARCH_GLOBAL), {
      payload: ENTITLEMENT_PAYLOADS.trial,
    });
    expect(guard(action)('q')).toBe('done');
    expect(action).toHaveBeenCalledWith('q');
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('explains the denial instead of running the action', () => {
    const action = vi.fn();
    const { guard } = captureHook(() => useFeatureGuard(FEATURES.SEARCH_GLOBAL), {
      payload: ENTITLEMENT_PAYLOADS.pastDue,
    });
    guard(action)();
    expect(action).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith(expect.stringContaining('payment'), {
      id: 'feature-denied-search.global',
    });
  });

  it('lets the caller handle the denial', () => {
    const onDenied = vi.fn();
    const { guard } = captureHook(() => useFeatureGuard(FEATURES.MARKETPLACE_SELL, { onDenied }), {
      payload: ENTITLEMENT_PAYLOADS.upgrade,
    });
    guard(vi.fn())();
    expect(onDenied).toHaveBeenCalledWith(expect.objectContaining({ code: 'PLAN_UPGRADE_REQUIRED' }));
    expect(toast.error).not.toHaveBeenCalled();
  });
});

describe('useFeatureDenialHandler', () => {
  it('locks the denied feature and explains it for a gated 403', () => {
    const store = makeAccessStore({ payload: ENTITLEMENT_PAYLOADS.trial });
    const handle = captureHook(() => useFeatureDenialHandler(), { store });

    expect(handle(featureDenialError('marketplace.contact'))).toBe(true);
    const state = store.getState().userSubscriptions;
    expect(state.entitlements.features['marketplace.contact'].allowed).toBe(false);
    expect(state.entitlementsStale).toBe(true);
    expect(toast.error).toHaveBeenCalledTimes(1);
  });

  it('ignores unrelated errors', () => {
    const handle = captureHook(() => useFeatureDenialHandler(), { payload: ENTITLEMENT_PAYLOADS.trial });
    expect(handle({ status: 500, message: 'boom' })).toBe(false);
    expect(handle({ status: 403, code: 'FORBIDDEN', details: null })).toBe(false);
    expect(toast.error).not.toHaveBeenCalled();
  });
});
