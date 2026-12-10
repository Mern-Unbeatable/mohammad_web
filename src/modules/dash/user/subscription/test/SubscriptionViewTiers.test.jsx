import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { configureStore } from '@reduxjs/toolkit';
import { userSubscriptionsReducer } from '@/features/dash/user/subscriptions';
import { userProfileReducer } from '@/features/dash/user/profile';
import SubscriptionView from '../pages/SubscriptionView';

const entry = (code, id, tier, label, price, period, available = true) => ({
  code, id, family: 'MEMBER', tier, label, interval: period === 'year' ? 'YEARLY' : 'MONTHLY', price, currency: 'EUR', period, vat: null, available,
});

const PLANS = {
  plans: [
    { id: 'monthly', code: 'MEMBER_MONTHLY', label: 'Monthly', price: 19.99, period: 'month', available: true },
    { id: 'yearly', code: 'MEMBER_YEARLY', label: 'Yearly', price: 239.88, period: 'year', available: true },
  ],
  catalogue: [
    entry('MEMBER_MONTHLY', 'monthly', 'BASIC', 'Monthly', 19.99, 'month'),
    entry('MEMBER_YEARLY', 'yearly', 'BASIC', 'Yearly', 239.88, 'year'),
    entry('MEMBER_STANDARD_MONTHLY', 'standard-monthly', 'STANDARD', 'Standard', 29.99, 'month'),
    entry('MEMBER_PREMIUM_MONTHLY', 'premium-monthly', 'PREMIUM', 'Premium', 39.99, 'month', false),
  ],
  features: ['Full directory access'],
};

// These tests describe the tabs-and-panel layout, which `?layout=classic` keeps; the card layout has its own tests.
const classic = (url) => `${url}${url.includes('?') ? '&' : '?'}layout=classic`;

const render = (state = {}, url = '/subscription') => {
  const store = configureStore({
    reducer: { userSubscriptions: userSubscriptionsReducer, userProfile: userProfileReducer },
    preloadedState: {
      userSubscriptions: { ...userSubscriptionsReducer(undefined, { type: '@@init' }), plans: PLANS, plansLoading: false, ...state },
    },
  });
  return renderToStaticMarkup(
    <Provider store={store}>
      <MemoryRouter initialEntries={[classic(url)]}>
        <SubscriptionView />
      </MemoryRouter>
    </Provider>,
  );
};

/** Full markup of the tier tab button with this label. */
const tab = (html, label) =>
  (html.match(/<button[^>]*role="tab".*?<\/button>/g) || []).find((button) =>
    button.includes(`>${label}<`),
  ) ?? '';

describe('SubscriptionView plan tiers', () => {
  it('shows a tab per tier with prices and disables the unavailable one', () => {
    const html = render();
    expect(html).toContain('role="tablist"');
    expect(tab(html, 'Basic')).toContain('aria-selected="true"');
    expect(tab(html, 'Standard')).toContain('aria-selected="false"');
    expect(tab(html, 'Standard')).not.toContain('disabled=""');
    expect(tab(html, 'Premium')).toContain('disabled=""');
    expect(html).toContain('Coming soon');
    expect(html).toContain('€29.99 / month');
  });

  it('shows the Basic card with its monthly/yearly toggle by default', () => {
    const html = render();
    expect(html).toContain('Lab Unity Basic');
    expect(html).toContain('>Yearly<');
    expect(html).not.toContain('Lab Unity Standard');
  });

  it("opens on the member's own tier, shows the Standard card and no interval toggle", () => {
    const html = render({
      subscription: { status: 'ACTIVE', isActive: true, plan: 'MONTHLY', planCode: 'MEMBER_STANDARD_MONTHLY' },
    });
    expect(html).toContain('Lab Unity Standard');
    expect(html).toContain('€29.99');
    expect(tab(html, 'Standard')).toContain('aria-selected="true"');
    expect(html).toContain('Current plan');
    expect(html).not.toContain('>Yearly<');
  });

  it('offers a switch to another tier for a paying member', () => {
    const html = render({
      subscription: { status: 'ACTIVE', isActive: true, plan: 'MONTHLY', planCode: 'MEMBER_MONTHLY' },
    });
    expect(html).toContain('Current plan');
    expect(tab(html, 'Basic')).toContain('Current');
  });

  it('opens the tier and interval named in the URL', () => {
    const plans = {
      ...PLANS,
      catalogue: [...PLANS.catalogue, entry('MEMBER_STANDARD_YEARLY', 'standard-yearly', 'STANDARD', 'Standard Yearly', 359.88, 'year')],
    };
    const html = render({ plans }, '/subscription?plan=standard&billing=yearly');
    expect(tab(html, 'Standard')).toContain('aria-selected="true"');
    expect(html).toContain('Lab Unity Standard');
    expect(html).toContain('€359.88');
  });

  it("lets the URL override the member's own tier, and ignores a tier that is not on sale", () => {
    const subscription = { status: 'ACTIVE', isActive: true, plan: 'MONTHLY', planCode: 'MEMBER_STANDARD_MONTHLY' };
    expect(tab(render({ subscription }, '/subscription?plan=basic'), 'Basic')).toContain('aria-selected="true"');
    expect(tab(render({ subscription }, '/subscription?plan=premium'), 'Standard')).toContain('aria-selected="true"');
  });

  it('keeps the page unchanged when only one tier is listed', () => {
    const html = render({ plans: { ...PLANS, catalogue: PLANS.catalogue.slice(0, 2) } });
    expect(html).not.toContain('role="tablist"');
    expect(html).toContain('Lab Unity Membership');
  });
});
