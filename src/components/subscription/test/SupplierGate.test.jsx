import { describe, expect, it } from 'vitest';
import { stripPathPrefix } from '@/shared/constants/subscriptionAccess';
import { ENTITLEMENT_PAYLOADS } from '@/features/dash/user/subscriptions/test/fixtures';
import SubscriptionGate from '../SubscriptionGate';
import { renderWithAccess } from './renderWithAccess';

const renderSupplierGate = ({ path, ...access }) =>
  renderWithAccess(
    <SubscriptionGate pathPrefix="/supplier" memberFallback={false}>
      <div>SUPPLIER_PAGE</div>
    </SubscriptionGate>,
    { path, ...access },
  );

const enforcedSupplier = {
  ...ENTITLEMENT_PAYLOADS.supplier,
  supplierPlanEnforcement: true,
  features: ENTITLEMENT_PAYLOADS.supplier.features.map((feature) => ({
    key: feature.key,
    label: feature.label,
    allowed: false,
    code: 'SUPPLIER_PLAN_REQUIRED',
  })),
};

describe('stripPathPrefix', () => {
  it.each([
    ['/supplier/chat', '/chat'],
    ['/supplier/recruitment/create', '/recruitment/create'],
    ['/supplier', '/'],
    ['/suppliers/x', '/suppliers/x'],
    ['/feed', '/feed'],
  ])('%s → %s', (path, expected) => {
    expect(stripPathPrefix(path, '/supplier')).toBe(expected);
  });
});

describe('SubscriptionGate in the supplier panel', () => {
  it('leaves suppliers on their historical full access (backend allows SUPPLIER_ROLE)', () => {
    const html = renderSupplierGate({ path: '/supplier/chat', payload: ENTITLEMENT_PAYLOADS.supplier });
    expect(html).toContain('SUPPLIER_PAGE');
  });

  it.each(['/supplier/chat', '/supplier/contacts', '/supplier/recruitment/create', '/supplier/general/my-posts'])(
    'locks %s when the backend denies the supplier plan',
    (path) => {
      const html = renderSupplierGate({ path, payload: enforcedSupplier });
      expect(html).not.toContain('SUPPLIER_PAGE');
      expect(html).toContain('Supplier plan required');
    },
  );

  it.each(['/supplier', '/supplier/ads', '/supplier/payments', '/supplier/general', '/supplier/profile'])(
    'never gates %s, which has no subscription feature',
    (path) => {
      expect(renderSupplierGate({ path, payload: enforcedSupplier })).toContain('SUPPLIER_PAGE');
    },
  );

  it('checks access while decisions load instead of using a member subscription record', () => {
    const html = renderSupplierGate({
      path: '/supplier/chat',
      loading: true,
      subscription: { status: 'EXPIRED', isActive: false },
    });
    expect(html).toContain('Checking your plan access');
    expect(html).not.toContain('SUPPLIER_PAGE');
  });
});
