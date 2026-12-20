import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { entitlementDenied } from '@/features/dash/user/subscriptions';
import { isPremiumPath, routeFeature } from '@/shared/constants/subscriptionAccess';
import { ENTITLEMENT_PAYLOADS } from '@/features/dash/user/subscriptions/test/fixtures';
import SubscriptionLimitCard from '../SubscriptionLimitCard';
import SubscriptionGate from '../SubscriptionGate';
import { makeAccessStore, renderWithAccess } from './renderWithAccess';

const renderCard = (props = {}) =>
  renderToStaticMarkup(
    <MemoryRouter>
      <SubscriptionLimitCard {...props} />
    </MemoryRouter>,
  );

const renderGate = ({ path = '/marketplace', ...access } = {}) =>
  renderWithAccess(
    <SubscriptionGate>
      <div>FEATURE_CONTENT</div>
    </SubscriptionGate>,
    { path, ...access },
  );

describe('SubscriptionLimitCard', () => {
  it('shows the lock heading, default message and pricing button', () => {
    const html = renderCard();
    expect(html).toContain('You’ve hit your plan’s limit');
    expect(html).toContain('See upgrade options');
    expect(html).toContain('Cancel or change plans anytime.');
  });

  it('renders usage when a max is provided', () => {
    const html = renderCard({ current: 5, max: 5, unit: 'listings' });
    expect(html).toContain('listings used');
    expect(html).toContain('>5 <');
    expect(html).toContain('/ 5');
  });

  it('omits usage when no max is provided', () => {
    expect(renderCard()).not.toContain('used');
  });

  it('accepts a custom title and message', () => {
    const html = renderCard({ title: 'No connections left', message: 'Upgrade to add more.' });
    expect(html).toContain('No connections left');
    expect(html).toContain('Upgrade to add more.');
  });

  it('accepts a custom call-to-action label', () => {
    const html = renderCard({ ctaLabel: 'Manage Subscription' });
    expect(html).toContain('Manage Subscription');
    expect(html).not.toContain('View Pricing Plans');
  });
});

describe('isPremiumPath', () => {
  it.each([
    '/feed',
    '/marketplace',
    '/marketplace/create',
    '/recruitment/5',
    '/chat/messages/1',
    '/surplus',
    '/surplus/public-listings',
    '/surplus/abc-123',
    '/surplus/create',
    '/surplus/my-listings',
    '/surplus/abc-123/edit',
  ])('treats %s as premium', (path) => expect(isPremiumPath(path)).toBe(true));

  it.each([
    '/subscription',
    '/profile',
    '/blogs',
    '/notifications',
    '/dashboard',
    '/general',
    '/general/42',
  ])('treats %s as non-premium', (path) => expect(isPremiumPath(path)).toBe(false));
});

describe('routeFeature', () => {
  it.each([
    ['/feed', 'feed.read'],
    ['/feed/post/9', 'feed.read'],
    ['/search', 'search.global'],
    ['/contacts', 'contacts.manage'],
    ['/chat', 'messaging.use'],
    ['/messages/3', 'messaging.use'],
    ['/marketplace', 'marketplace.browse'],
    ['/marketplace/12', 'marketplace.browse'],
    ['/marketplace/create', 'marketplace.sell'],
    ['/marketplace/12/edit', 'marketplace.sell'],
    ['/recruitment', 'recruitment.browse'],
    ['/recruitment/5', 'recruitment.browse'],
    ['/recruitment/create', 'recruitment.post'],
    ['/recruitment/5/edit', 'recruitment.post'],
    ['/recruitment/my-jobs', 'recruitment.post'],
    ['/general/my-posts', 'general.publish'],
    ['/surplus/create', 'surplus.publish'],
    ['/surplus/my-listings', 'surplus.publish'],
    ['/surplus/abc/edit', 'surplus.publish'],
    ['/surplus/public-listings', 'surplus.contact'],
    ['/surplus/abc-123', 'surplus.contact'],
  ])('maps %s to %s', (path, feature) => expect(routeFeature(path)).toBe(feature));

  it('ignores look-alike sections and trailing slashes', () => {
    expect(routeFeature('/feedback')).toBeNull();
    expect(routeFeature('/marketplace/')).toBe('marketplace.browse');
  });
});

describe('SubscriptionGate — backend entitlements', () => {
  it.each([
    ['trial', ENTITLEMENT_PAYLOADS.trial],
    ['paid', ENTITLEMENT_PAYLOADS.paid],
    ['supplier', ENTITLEMENT_PAYLOADS.supplier],
    ['admin', ENTITLEMENT_PAYLOADS.admin],
  ])('lets a %s account through', (_label, payload) => {
    const html = renderGate({ path: '/marketplace', payload });
    expect(html).toContain('FEATURE_CONTENT');
    expect(html).not.toContain('View Pricing Plans');
  });

  it('keeps the community wall open for an expired trial', () => {
    const html = renderGate({ path: '/feed', payload: ENTITLEMENT_PAYLOADS.expiredTrial });
    expect(html).toContain('FEATURE_CONTENT');
    expect(html).not.toContain('View Pricing Plans');
  });

  it('keeps contacts and messaging open when membership is inactive', () => {
    expect(
      renderGate({ path: '/contacts', payload: ENTITLEMENT_PAYLOADS.expiredPaid }),
    ).toContain('FEATURE_CONTENT');
    expect(renderGate({ path: '/chat', payload: ENTITLEMENT_PAYLOADS.pastDue })).toContain(
      'FEATURE_CONTENT',
    );
  });

  it('shows the membership-ended screen for paid modules when expired', () => {
    const html = renderGate({ path: '/recruitment', payload: ENTITLEMENT_PAYLOADS.expiredPaid });
    expect(html).toContain('Your membership has expired.');
    expect(html).not.toContain('FEATURE_CONTENT');
  });

  it('shows the payment-issue screen for paid modules when past due', () => {
    const html = renderGate({ path: '/marketplace', payload: ENTITLEMENT_PAYLOADS.pastDue });
    expect(html).toContain('Payment issue');
    expect(html).toContain('Manage Subscription');
    expect(html).not.toContain('FEATURE_CONTENT');
  });

  it('shows subscription-required for paid search without a subscription', () => {
    const html = renderGate({ path: '/search', payload: ENTITLEMENT_PAYLOADS.noSubscription });
    expect(html).toContain('Subscription required');
    expect(html).not.toContain('FEATURE_CONTENT');
  });

  it('shows upgrade-required only on the routes the plan lacks', () => {
    const create = renderGate({ path: '/marketplace/create', payload: ENTITLEMENT_PAYLOADS.upgrade });
    expect(create).toContain('Upgrade required');
    expect(create).toContain('View Plans');
    expect(create).not.toContain('FEATURE_CONTENT');

    expect(renderGate({ path: '/marketplace', payload: ENTITLEMENT_PAYLOADS.upgrade })).toContain('FEATURE_CONTENT');
  });

  it('trusts the backend over the local subscription (e.g. a granted plan)', () => {
    const html = renderGate({
      path: '/marketplace',
      payload: ENTITLEMENT_PAYLOADS.paid,
      subscription: { status: 'EXPIRED', isActive: false },
    });
    expect(html).toContain('FEATURE_CONTENT');
  });

  it('never locks ungated routes', () => {
    for (const path of ['/subscription', '/profile', '/general', '/general/7', '/blogs', '/notifications']) {
      expect(renderGate({ path, payload: ENTITLEMENT_PAYLOADS.noSubscription })).toContain('FEATURE_CONTENT');
    }
  });

  it('locks publishing in General while reads stay open', () => {
    const html = renderGate({ path: '/general/my-posts', payload: ENTITLEMENT_PAYLOADS.expiredTrial });
    expect(html).not.toContain('FEATURE_CONTENT');
  });

  it('locks a feature after the backend refused it with a 403', () => {
    const store = makeAccessStore({ payload: ENTITLEMENT_PAYLOADS.trial });
    store.dispatch(entitlementDenied({ feature: 'feed.read', code: 'SUBSCRIPTION_REQUIRED' }));
    const html = renderWithAccess(
      <SubscriptionGate>
        <div>FEATURE_CONTENT</div>
      </SubscriptionGate>,
      { path: '/feed', store },
    );
    expect(html).not.toContain('FEATURE_CONTENT');
  });
});

describe('SubscriptionGate — loading and failures', () => {
  it('checks access instead of flashing a page for an inactive member', () => {
    const html = renderGate({ path: '/marketplace', loading: true, subscription: { status: 'EXPIRED', isActive: false } });
    expect(html).toContain('Checking your plan access');
    expect(html).not.toContain('FEATURE_CONTENT');
  });

  it('checks access for an active member while entitlements still load', () => {
    const html = renderGate({ path: '/marketplace', loading: true, subscription: { status: 'ACTIVE', isActive: true } });
    expect(html).toContain('Checking your plan access');
    expect(html).not.toContain('FEATURE_CONTENT');
  });

  it('checks access while membership is still unknown', () => {
    const html = renderGate({ path: '/marketplace' });
    expect(html).toContain('Checking your plan access');
    expect(html).not.toContain('FEATURE_CONTENT');
  });

  it('falls back to the local subscription when entitlements fail to load', () => {
    const error = { message: 'Server error', code: null, status: 500 };

    const pastDue = renderGate({ path: '/recruitment', error, subscription: { status: 'PAST_DUE', isActive: false } });
    expect(pastDue).toContain('Payment issue');
    expect(pastDue).not.toContain('FEATURE_CONTENT');

    const expired = renderGate({ path: '/marketplace', error, subscription: { status: 'EXPIRED', isActive: false } });
    expect(expired).toContain('View Pricing Plans');
    expect(expired).not.toContain('FEATURE_CONTENT');

    // Community routes stay open even if entitlements fail while membership is inactive.
    expect(
      renderGate({ path: '/feed', error, subscription: { status: 'EXPIRED', isActive: false } }),
    ).toContain('FEATURE_CONTENT');

    const active = renderGate({ path: '/marketplace', error, subscription: { status: 'TRIAL', isActive: true } });
    expect(active).toContain('FEATURE_CONTENT');

    // No membership yet → stay on the access check, do not mount the page.
    const unknown = renderGate({ path: '/marketplace', error });
    expect(unknown).toContain('Checking your plan access');
    expect(unknown).not.toContain('FEATURE_CONTENT');
  });
});

