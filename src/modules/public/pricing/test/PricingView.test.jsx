import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { configureStore } from '@reduxjs/toolkit';
import { userSubscriptionsReducer } from '@/features/dash/user/subscriptions';
import PricingView from '../pages/PricingView';

const entry = (code, id, tier, price, period, extra = {}) => ({
  code, id, family: 'MEMBER', tier, label: tier, interval: period === 'year' ? 'YEARLY' : 'MONTHLY',
  price, currency: 'EUR', period, vat: 'EXCLUSIVE', vatRatePercent: 21, available: true, ...extra,
});

const legacyPlans = [
  { id: 'monthly', code: 'MEMBER_MONTHLY', label: 'Monthly', price: 19.99, period: 'month', available: true },
  { id: 'yearly', code: 'MEMBER_YEARLY', label: 'Yearly', price: 239.88, period: 'year', available: true },
];

const PLANS = {
  plans: legacyPlans,
  catalogue: [
    entry('MEMBER_MONTHLY', 'monthly', 'BASIC', 19.99, 'month', { priceInclVat: 24.19 }),
    entry('MEMBER_YEARLY', 'yearly', 'BASIC', 239.88, 'year', { vat: 'UNCONFIRMED', priceInclVat: null }),
    entry('MEMBER_STANDARD_MONTHLY', 'standard-monthly', 'STANDARD', 29.99, 'month', { priceInclVat: 36.29 }),
    entry('MEMBER_STANDARD_YEARLY', 'standard-yearly', 'STANDARD', 359.88, 'year', { priceInclVat: 435.45 }),
    entry('MEMBER_PREMIUM_MONTHLY', 'premium-monthly', 'PREMIUM', 39.99, 'month', { priceInclVat: 48.39, available: false }),
  ],
  features: ['Professional feed'],
  featureMatrix: [{ key: 'feed.read', label: 'Read the professional feed', minimumTier: 'BASIC' }],
  usageLimits: { enforced: false, period: 'month', metrics: [] },
  tax: { automatic: true, ratePercent: 21 },
  trialDays: 365,
  paymentConfigured: true,
};

const render = (plans, path = '/pricing') => {
  const store = configureStore({
    reducer: {
      userSubscriptions: userSubscriptionsReducer,
      auth: () => ({ user: null, isAuthenticated: false }),
    },
    preloadedState: {
      userSubscriptions: { ...userSubscriptionsReducer(undefined, { type: '@@init' }), plans },
    },
  });
  return renderToStaticMarkup(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <PricingView />
      </MemoryRouter>
    </Provider>,
  );
};

describe('PricingView', () => {
  it('shows subscription-style cards, Monthly/Yearly switch and the marketing table', () => {
    const html = render(PLANS);
    expect(html).toContain('Choose your plan');
    expect(html).not.toContain('role="tablist"');
    expect(html).toContain('aria-label="Billing interval"');
    expect((html.match(/<article/g) || []).length).toBe(3);
    expect(html).toContain('data-tier="BASIC"');
    expect(html).toContain('data-tier="STANDARD"');
    expect(html).toContain('data-tier="PREMIUM"');
    for (const price of ['€19.99', '€29.99']) expect(html).toContain(price);
    expect(html).toContain('Excl. VAT · €24.19 incl. 21% VAT');
    expect(html).toContain('New members start with a 1 year free trial.');
    expect(html).toContain('Compare plans');
    expect(html).toContain('Professional Feed');
    expect(html).toContain('Company Page');
    expect(html).toContain('Paid add-on');
    expect(html).toContain('Coming soon');
    expect(html.match(/Get started/g)?.length).toBeGreaterThanOrEqual(2);
  });

  it('omits VAT-inclusive prices while Stripe Tax is off', () => {
    const html = render({ ...PLANS, tax: { automatic: false, ratePercent: 21 } });
    expect(html).not.toContain('incl. 21% VAT');
  });

  it('fills in demo Standard / Premium cards when the API only lists Basic', () => {
    const html = render({
      ...PLANS,
      catalogue: PLANS.catalogue.slice(0, 2),
      featureMatrix: undefined,
      usageLimits: undefined,
    });
    expect((html.match(/<article/g) || []).length).toBe(3);
    expect(html).toContain('Compare plans');
    expect(html).toContain('Professional Feed');
    expect(html).toContain('Paid add-on');
  });

  it('honours ?billing=yearly for card prices and the interval switch', () => {
    const html = render(PLANS, '/pricing?billing=yearly');
    expect(html).toMatch(/aria-pressed="true"[^>]*>Yearly</);
    expect(html).toContain('€239.88');
    expect(html).toContain('€359.88');
    expect(html).toContain('/ year');
  });
});
