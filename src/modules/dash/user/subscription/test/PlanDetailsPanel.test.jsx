import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { configureStore } from '@reduxjs/toolkit';
import { toPlanComparison, userSubscriptionsReducer } from '@/features/dash/user/subscriptions';
import { userProfileReducer } from '@/features/dash/user/profile';
import SubscriptionView from '../pages/SubscriptionView';
import PlanDetailsList from '../components/plans/PlanDetailsList';
import { PANEL_STATE, toTierPanel } from '../utils/plans';

const entry = (code, id, tier, price, period) => ({
  code, id, family: 'MEMBER', tier, label: id, interval: period === 'year' ? 'YEARLY' : 'MONTHLY', price, currency: 'EUR', period, vat: null, available: true,
});

const CATALOGUE = [
  entry('MEMBER_MONTHLY', 'monthly', 'BASIC', 19.99, 'month'),
  entry('MEMBER_YEARLY', 'yearly', 'BASIC', 239.88, 'year'),
  entry('MEMBER_STANDARD_MONTHLY', 'standard-monthly', 'STANDARD', 29.99, 'month'),
  entry('MEMBER_STANDARD_YEARLY', 'standard-yearly', 'STANDARD', 359.88, 'year'),
  entry('MEMBER_PREMIUM_MONTHLY', 'premium-monthly', 'PREMIUM', 39.99, 'month'),
  entry('MEMBER_PREMIUM_YEARLY', 'premium-yearly', 'PREMIUM', 479.88, 'year'),
];

// A matrix where tiers differ, so every state is exercised.
const MATRIX = [
  { key: 'feed.read', label: 'Read the professional feed', minimumTier: 'BASIC' },
  { key: 'recruitment.post', label: 'Post jobs and review applicants', minimumTier: 'STANDARD' },
  { key: 'surplus.publish', label: 'Create surplus listings', minimumTier: 'PREMIUM' },
  { key: 'search.global', label: 'Global search', minimumTier: 'BASIC' },
  { key: 'labs.sandbox', label: 'Unlisted area feature', minimumTier: 'BASIC' },
];

const LIMITS = {
  enforced: true,
  period: 'month',
  metrics: [
    { key: 'feed.posts', label: 'Feed posts', feature: 'feed.read', limits: { BASIC: 30, STANDARD: 100, PREMIUM: null } },
    { key: 'surplus.listings', label: 'Surplus listings', feature: 'surplus.publish', limits: { BASIC: 5, STANDARD: 25, PREMIUM: 80 } },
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

// The right-hand panel belongs to the tabs-and-panel layout, which `?layout=classic` keeps.
const classic = (url) => `${url}${url.includes('?') ? '&' : '?'}layout=classic`;

const render = (plans, url = '/subscription') => {
  const store = configureStore({
    reducer: { userSubscriptions: userSubscriptionsReducer, userProfile: userProfileReducer },
    preloadedState: {
      userSubscriptions: { ...userSubscriptionsReducer(undefined, { type: '@@init' }), plans, plansLoading: false },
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

/** The right-hand panel only: from its heading to the help link. */
const panelOf = (html) => html.slice(html.lastIndexOf('<h2', html.indexOf('plan details')), html.indexOf('Need help'));
/** The two halves of the plan card, without the tabs, toggle or rest of the page. */
const cardOf = (html) => html.slice(html.indexOf('md:grid-cols-2'), html.indexOf('Need help'));
/** The `<li>` of the panel row with this label. */
const row = (html, label) => (html.match(/<li data-state="[^"]*".*?<\/li>/g) || []).find((li) => li.includes(label)) ?? '';
const stateOf = (html, label) => row(html, label).match(/data-state="([^"]*)"/)?.[1] ?? null;

describe('toTierPanel', () => {
  const comparison = toPlanComparison(payload());

  it('marks each feature included or unavailable by its minimum tier', () => {
    const states = (tier) =>
      Object.fromEntries(toTierPanel(comparison, tier).areas.flatMap((a) => a.items).map((i) => [i.key, i.state]));
    expect(states('BASIC')).toMatchObject({
      'feed.read': PANEL_STATE.INCLUDED,
      'recruitment.post': PANEL_STATE.UNAVAILABLE,
      'surplus.publish': PANEL_STATE.UNAVAILABLE,
    });
    expect(states('STANDARD')).toMatchObject({ 'recruitment.post': PANEL_STATE.INCLUDED, 'surplus.publish': PANEL_STATE.UNAVAILABLE });
    expect(states('PREMIUM')['surplus.publish']).toBe(PANEL_STATE.INCLUDED);
  });

  it('groups features into areas and keeps unknown ones under Other', () => {
    expect(toTierPanel(comparison, 'BASIC').areas.map((a) => [a.label, a.items.map((i) => i.key)])).toEqual([
      ['Feed', ['feed.read']],
      ['Recruitment', ['recruitment.post']],
      ['Surplus', ['surplus.publish']],
      ['Network & tools', ['search.global']],
      ['Other', ['labs.sandbox']],
    ]);
  });

  it('shows allowances as limited, unlimited or unavailable per tier', () => {
    const items = (tier) => Object.fromEntries(toTierPanel(comparison, tier).allowances.items.map((i) => [i.key, [i.state, i.detail]]));
    expect(items('BASIC')).toEqual({
      'feed.posts': [PANEL_STATE.LIMITED, 'Up to 30 / month'],
      'surplus.listings': [PANEL_STATE.UNAVAILABLE, 'Not included'],
    });
    expect(items('STANDARD')['feed.posts']).toEqual([PANEL_STATE.LIMITED, 'Up to 100 / month']);
    expect(items('PREMIUM')).toEqual({
      'feed.posts': [PANEL_STATE.UNLIMITED, 'Unlimited'],
      'surplus.listings': [PANEL_STATE.LIMITED, 'Up to 80 / month'],
    });
    expect(toTierPanel(comparison, 'BASIC').allowances.defined).toBe(true);
  });

  it('reports allowances as not defined while limits are not enforced, never as a number', () => {
    const panel = toTierPanel(toPlanComparison(payload({ usageLimits: { enforced: false, metrics: [] } })), 'STANDARD');
    expect(panel.allowances).toEqual({ defined: false, items: [] });
  });

  it('has no offers, and no panel without a tier or a published matrix', () => {
    expect(toTierPanel(comparison, 'BASIC').offers).toEqual([]);
    expect(toTierPanel(comparison, null)).toBeNull();
    expect(toTierPanel(toPlanComparison(payload({ featureMatrix: undefined })), 'BASIC')).toBeNull();
  });
});

describe('PlanDetailsList', () => {
  it('uses a distinct indicator and wording for each state', () => {
    const html = renderToStaticMarkup(<PlanDetailsList panel={toTierPanel(toPlanComparison(payload()), 'PREMIUM')} />);
    expect(stateOf(html, 'Read the professional feed')).toBe('included');
    expect(stateOf(html, 'Feed posts')).toBe('unlimited');
    expect(row(html, 'Feed posts')).toContain('Unlimited');
    expect(stateOf(html, 'Surplus listings')).toBe('limited');
    expect(row(html, 'Surplus listings')).toContain('Up to 80 / month');
    const basic = renderToStaticMarkup(<PlanDetailsList panel={toTierPanel(toPlanComparison(payload()), 'BASIC')} />);
    expect(stateOf(basic, 'Post jobs and review applicants')).toBe('unavailable');
    expect(row(basic, 'Post jobs and review applicants')).toContain('Not included');
  });
});

describe('SubscriptionView plan details panel', () => {
  it('shows Basic, Standard and Premium their own marketing comparison content from the URL', () => {
    const basic = panelOf(render(payload(), '/subscription?plan=basic'));
    expect(basic).toContain('Basic plan details');
    expect(stateOf(basic, 'Company Page')).toBe('unavailable');
    expect(stateOf(basic, 'Professional Feed')).toBe('included');
    expect(row(basic, 'Active Marketplace Listings')).toContain('Up to 3 / month');

    const standard = panelOf(render(payload(), '/subscription?plan=standard&billing=monthly'));
    expect(standard).toContain('Standard plan details');
    expect(stateOf(standard, 'Company Page')).toBe('included');
    expect(stateOf(standard, 'Featured Placement')).toBe('addon');
    expect(row(standard, 'Active Job Posts')).toContain('Up to 2 / month');

    const premium = panelOf(render(payload(), '/subscription?plan=premium&billing=monthly'));
    expect(premium).toContain('Premium plan details');
    expect(stateOf(premium, 'Analytics')).toBe('included');
    expect(stateOf(premium, 'Active Marketplace Listings')).toBe('unlimited');
    expect(row(premium, 'Sponsored Blog Interview / Year')).toContain('Up to 1 / year');
  });

  it('keeps the same content when the interval changes', () => {
    for (const tier of ['basic', 'standard', 'premium']) {
      const monthly = panelOf(render(payload(), `/subscription?plan=${tier}&billing=monthly`));
      const yearly = panelOf(render(payload(), `/subscription?plan=${tier}&billing=yearly`));
      expect(monthly).not.toBe('');
      expect(yearly).toBe(monthly);
    }
  });

  it('keeps the price on the left and the details on the right of one card', () => {
    const html = render(payload(), '/subscription?plan=standard&billing=yearly');
    expect(html).toContain('€359.88');
    expect(html.indexOf('€359.88')).toBeLessThan(html.indexOf('Standard plan details'));
    // One grid holds both halves.
    expect(html).toContain('grid grid-cols-1 md:grid-cols-2');
    expect(html.match(/grid grid-cols-1 md:grid-cols-2/g)).toHaveLength(1);
  });

  it('stacks on small screens and allows content to shrink instead of overflowing', () => {
    const html = render(payload(), '/subscription?plan=standard');
    expect(html).toMatch(/class="[^"]*grid-cols-1[^"]*md:grid-cols-2/);
    expect(html).toContain('min-w-0 border-b');
    expect(html).toContain('min-w-0 bg-secondary');
    expect(html).toContain('break-words');
    expect(cardOf(html)).not.toMatch(/min-w-\[\d+px\]|\bw-\[\d+px\]/);
  });

  it('always shows the marketing allowances and offers placeholder', () => {
    const html = panelOf(render(payload({ usageLimits: { enforced: false, metrics: [] } }), '/subscription?plan=premium'));
    expect(html).toContain('Active Job Posts');
    expect(html).toContain('Up to 5 / month');
    expect(html).toContain('Unlimited');
    expect(html).toContain('No offers are available for this plan right now.');
  });

  it('keeps plan details when the API omits a feature matrix', () => {
    const html = render(payload({ featureMatrix: [] }), '/subscription?plan=standard');
    expect(html).toContain('Standard plan details');
    expect(html).toContain('Professional Feed');
    expect(html).toContain('Company Page');
  });

  it('keeps the current-plan and unavailable-plan states', () => {
    const subscription = { status: 'ACTIVE', isActive: true, plan: 'MONTHLY', planCode: 'MEMBER_STANDARD_MONTHLY' };
    const store = configureStore({
      reducer: { userSubscriptions: userSubscriptionsReducer, userProfile: userProfileReducer },
      preloadedState: {
        userSubscriptions: {
          ...userSubscriptionsReducer(undefined, { type: '@@init' }),
          plans: payload({ catalogue: CATALOGUE.map((p) => (p.tier === 'PREMIUM' ? { ...p, available: false } : p)) }),
          plansLoading: false,
          subscription,
        },
      },
    });
    const html = renderToStaticMarkup(
      <Provider store={store}>
        <MemoryRouter initialEntries={[classic('/subscription')]}>
          <SubscriptionView />
        </MemoryRouter>
      </Provider>,
    );
    expect(html).toContain('Standard plan details');
    expect(html).toContain('Current plan');
    expect(html).toContain('Coming soon');
  });
});
