import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { configureStore } from '@reduxjs/toolkit';
import { userSubscriptionsReducer } from '@/features/dash/user/subscriptions';
import { userProfileReducer } from '@/features/dash/user/profile';
import SubscriptionView from '../pages/SubscriptionView';

const entry = (code, id, tier, price, period, available = true) => ({
  code, id, family: 'MEMBER', tier, label: id, interval: period === 'year' ? 'YEARLY' : 'MONTHLY', price, currency: 'EUR', period, vat: null, available,
});

const CATALOGUE = [
  entry('MEMBER_MONTHLY', 'monthly', 'BASIC', 19.99, 'month'),
  entry('MEMBER_YEARLY', 'yearly', 'BASIC', 239.88, 'year'),
  entry('MEMBER_STANDARD_MONTHLY', 'standard-monthly', 'STANDARD', 29.99, 'month'),
  entry('MEMBER_STANDARD_YEARLY', 'standard-yearly', 'STANDARD', 359.88, 'year'),
  entry('MEMBER_PREMIUM_MONTHLY', 'premium-monthly', 'PREMIUM', 39.99, 'month'),
  entry('MEMBER_PREMIUM_YEARLY', 'premium-yearly', 'PREMIUM', 479.88, 'year'),
];

const MATRIX = [
  { key: 'feed.read', label: 'Read the professional feed', minimumTier: 'BASIC' },
  { key: 'recruitment.post', label: 'Post jobs and review applicants', minimumTier: 'STANDARD' },
  { key: 'search.global', label: 'Global search', minimumTier: 'BASIC' },
];

const LIMITS = {
  enforced: true,
  period: 'month',
  metrics: [
    { key: 'feed.posts', label: 'Feed posts', feature: 'feed.read', limits: { BASIC: 30, STANDARD: 100, PREMIUM: null } },
  ],
};

const payload = (overrides = {}) => ({
  plans: [
    { id: 'monthly', code: 'MEMBER_MONTHLY', label: 'Monthly', price: 19.99, period: 'month', available: true },
    { id: 'yearly', code: 'MEMBER_YEARLY', label: 'Yearly', price: 239.88, period: 'year', available: true },
  ],
  catalogue: CATALOGUE,
  features: ['Full directory access'],
  featureMatrix: MATRIX,
  usageLimits: LIMITS,
  ...overrides,
});

const render = (plans, url = '/subscription', subscription) => {
  const store = configureStore({
    reducer: { userSubscriptions: userSubscriptionsReducer, userProfile: userProfileReducer },
    preloadedState: {
      userSubscriptions: {
        ...userSubscriptionsReducer(undefined, { type: '@@init' }),
        plans,
        plansLoading: false,
        ...(subscription ? { subscription } : {}),
      },
    },
  });
  return renderToStaticMarkup(
    <Provider store={store}>
      <MemoryRouter initialEntries={[url]}>
        <SubscriptionView />
      </MemoryRouter>
    </Provider>,
  );
};

/** Markup of one tier's card. */
const card = (html, tier) =>
  (html.match(/<article.*?<\/article>/g) || []).find((article) => article.includes(`data-tier="${tier}"`)) ?? '';
const buttonText = (cardHtml) => cardHtml.match(/<button[^>]*>(.*?)<\/button>/)?.[1].replace(/<[^>]+>/g, '') ?? null;
const rowState = (html, label) =>
  ((html.match(/<li data-state="[^"]*".*?<\/li>/g) || []).find((li) => li.includes(label)) ?? '').match(/data-state="([^"]*)"/)?.[1] ?? null;

const ACTIVE_STANDARD = {
  status: 'ACTIVE', isActive: true, plan: 'MONTHLY', planCode: 'MEMBER_STANDARD_MONTHLY', paymentMethod: 'Stripe',
};

describe('SubscriptionView plan cards', () => {
  it('shows one card per tier side by side, with no tabs', () => {
    const html = render(payload());
    expect((html.match(/<article/g) || []).length).toBe(3);
    expect(html.indexOf('data-tier="BASIC"')).toBeLessThan(html.indexOf('data-tier="STANDARD"'));
    expect(html.indexOf('data-tier="STANDARD"')).toBeLessThan(html.indexOf('data-tier="PREMIUM"'));
    expect(html).not.toContain('role="tablist"');
    expect(html).toContain('grid grid-cols-1 gap-5 lg:grid-cols-3');
  });

  it('prices every card at the interval on screen', () => {
    const monthly = render(payload(), '/subscription?billing=monthly');
    expect(card(monthly, 'BASIC')).toContain('€19.99');
    expect(card(monthly, 'STANDARD')).toContain('€29.99');
    expect(card(monthly, 'PREMIUM')).toContain('€39.99');
    expect(card(monthly, 'PREMIUM')).toContain('/ month');

    const yearly = render(payload(), '/subscription?plan=standard&billing=yearly');
    expect(card(yearly, 'BASIC')).toContain('€239.88');
    expect(card(yearly, 'STANDARD')).toContain('€359.88');
    expect(card(yearly, 'PREMIUM')).toContain('€479.88');
    expect(card(yearly, 'STANDARD')).toContain('/ year');
  });

  it('offers a Monthly/Yearly switch showing the active interval', () => {
    const html = render(payload(), '/subscription?plan=premium&billing=yearly');
    expect(html).toContain('aria-label="Billing interval"');
    expect(html).toMatch(/aria-pressed="true"[^>]*>Yearly</);
    expect(html).toMatch(/aria-pressed="false"[^>]*>Monthly</);
  });

  it('highlights the card of the tier in the URL', () => {
    for (const [param, tier] of [['basic', 'BASIC'], ['standard', 'STANDARD'], ['premium', 'PREMIUM']]) {
      const html = render(payload(), `/subscription?plan=${param}&billing=monthly`);
      expect(card(html, tier)).toContain('data-selected="true"');
      expect((html.match(/data-selected="true"/g) || []).length).toBe(1);
    }
  });

  it('keeps a tier on its own plan when it does not sell the interval', () => {
    const plans = payload({ catalogue: CATALOGUE.filter((plan) => plan.code !== 'MEMBER_PREMIUM_YEARLY') });
    const html = render(plans, '/subscription?plan=basic&billing=yearly');
    expect(card(html, 'STANDARD')).toContain('€359.88');
    expect(card(html, 'PREMIUM')).toContain('€39.99');
    expect(card(html, 'PREMIUM')).toContain('/ month');
  });

  it('shows each card the marketing comparison features and allowances', () => {
    const html = render(payload());
    expect(rowState(card(html, 'BASIC'), 'Company Page')).toBe('unavailable');
    expect(rowState(card(html, 'STANDARD'), 'Company Page')).toBe('included');
    expect(card(html, 'BASIC')).toContain('Up to 3 / month');
    expect(card(html, 'STANDARD')).toContain('Up to 2 / month');
    expect(rowState(card(html, 'PREMIUM'), 'Active Marketplace Listings')).toBe('unlimited');
    expect(rowState(card(html, 'BASIC'), 'Featured Placement')).toBe('addon');

    // Marketing allowances stay even when the API says limits are off.
    const undefinedLimits = render(payload({ usageLimits: { enforced: false, metrics: [] } }));
    expect(card(undefinedLimits, 'PREMIUM')).toContain('Up to 5 / month');
    expect(card(undefinedLimits, 'PREMIUM')).toContain('Unlimited');
  });

  it('keeps the same features when only the interval changes', () => {
    const features = (html, tier) => card(html, tier).slice(card(html, tier).indexOf('aria-label="Features"'));
    for (const tier of ['BASIC', 'STANDARD', 'PREMIUM']) {
      const monthly = render(payload(), '/subscription?plan=standard&billing=monthly');
      const yearly = render(payload(), '/subscription?plan=standard&billing=yearly');
      expect(features(yearly, tier)).toBe(features(monthly, tier));
    }
  });

  it('keeps marketing features when the API omits a matrix', () => {
    const html = render(payload({ featureMatrix: [] }));
    expect(card(html, 'STANDARD')).toContain('Professional Feed');
    expect(card(html, 'STANDARD')).toContain('Company Page');
  });

  it("labels each card's button Upcoming/Coming soon and keeps every tier disabled", () => {
    const fresh = render(payload());
    expect(buttonText(card(fresh, 'BASIC'))).toBe('Upcoming');
    expect(buttonText(card(fresh, 'PREMIUM'))).toBe('Upcoming');
    expect(card(fresh, 'BASIC')).toMatch(/<button[^>]*disabled=""/);
    expect(card(fresh, 'PREMIUM')).toMatch(/<button[^>]*disabled=""/);

    const member = render(payload(), '/subscription', ACTIVE_STANDARD);
    expect(buttonText(card(member, 'STANDARD'))).toBe('Upcoming');
    expect(card(member, 'STANDARD')).toMatch(/<button[^>]*disabled=""/);
    expect(card(member, 'BASIC')).toMatch(/<button[^>]*disabled=""/);
    expect(card(member, 'PREMIUM')).toMatch(/<button[^>]*disabled=""/);

    const unavailable = render(
      payload({ catalogue: CATALOGUE.map((plan) => (plan.tier === 'PREMIUM' ? { ...plan, available: false } : plan)) }),
    );
    expect(buttonText(card(unavailable, 'PREMIUM'))).toBe('Coming soon');
    expect(card(unavailable, 'PREMIUM')).toMatch(/<button[^>]*disabled=""/);
    expect(card(unavailable, 'PREMIUM')).toContain('Not on sale yet');
  });

  it('shows no cancel, billing or help strip under the cards', () => {
    const html = render(payload(), '/subscription', ACTIVE_STANDARD);
    const below = html.slice(html.lastIndexOf('</article>'));
    expect(below).not.toContain('Cancel subscription');
    expect(below).not.toContain('Manage billing');
    expect(below).not.toContain('Need help?');
  });

  it('keeps the membership-ended note under the cards as plain text', () => {
    const html = render(payload(), '/subscription', { status: 'EXPIRED', isActive: false, plan: 'MONTHLY', planCode: 'MEMBER_MONTHLY' });
    expect(html).toContain('Your previous membership has ended.');
  });

  it('stacks the cards on small screens without fixed widths', () => {
    const html = render(payload());
    expect(html).toContain('grid-cols-1');
    expect(card(html, 'BASIC')).toContain('min-w-0');
    expect(card(html, 'BASIC')).not.toMatch(/\bmin-w-\[\d+px\]|\bw-\[\d+px\]/);
    expect(html).toContain('lg:grid-cols-3');
  });

  it('keeps the previous design under ?layout=classic', () => {
    const classic = render(payload(), '/subscription?layout=classic');
    expect(classic).toContain('role="tablist"');
    expect(classic).not.toContain('<article');
  });

  it('fills in demo Standard / Premium cards when the API only lists Basic', () => {
    const single = render(payload({ catalogue: CATALOGUE.slice(0, 2), featureMatrix: undefined, usageLimits: undefined }));
    expect((single.match(/<article/g) || []).length).toBe(3);
    expect(single).toContain('Professional Feed');
    expect(single).toContain('Active Marketplace Listings');
  });
});
