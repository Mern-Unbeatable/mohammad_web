import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { configureStore } from '@reduxjs/toolkit';
import { userSubscriptionsReducer } from '@/features/dash/user/subscriptions';
import { userProfileReducer } from '@/features/dash/user/profile';
import SubscriptionView from '../pages/SubscriptionView';

const PLANS = {
  plans: [
    { id: 'MONTHLY', label: 'Monthly', price: 10, period: 'month' },
    { id: 'YEARLY', label: 'Yearly', price: 100, period: 'year' },
  ],
  features: ['Full directory access'],
};

const render = (subscriptionsState = {}) => {
  const store = configureStore({
    reducer: { userSubscriptions: userSubscriptionsReducer, userProfile: userProfileReducer },
    preloadedState: {
      userSubscriptions: {
        ...userSubscriptionsReducer(undefined, { type: '@@init' }),
        ...subscriptionsState,
      },
    },
  });
  return renderToStaticMarkup(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/subscription']}>
        <SubscriptionView />
      </MemoryRouter>
    </Provider>,
  );
};

/** Opening tag of the subscribe button (the full-width primary button in the plan card). */
const subscribeButton = (html) => html.match(/<button type="button"[^>]*mt-6 inline-flex w-full[^>]*>/)?.[0] ?? '';

const selectedCycle = (html) =>
  html.match(/<button type="button" class="[^"]*bg-primary text-white shadow-sm[^"]*">([^<]+)</)?.[1];

describe('SubscriptionView', () => {
  it('shows an error message without plans', () => {
    expect(render({ plans: null, plansLoading: false })).toContain(
      'Unable to load subscription plans.',
    );
  });

  it('defaults to monthly for a new member', () => {
    const html = render({ plans: PLANS, plansLoading: false });
    expect(selectedCycle(html)).toBe('Monthly');
    expect(html).toContain('Full directory access');
    expect(html).not.toContain('Cancel subscription');
  });

  it("selects the member's yearly plan and marks it current", () => {
    const html = render({
      plans: PLANS,
      plansLoading: false,
      loading: true,
      subscription: { status: 'ACTIVE', plan: 'YEARLY', isActive: true },
    });
    expect(selectedCycle(html)).toBe('Yearly');
    expect(html).toContain('Current plan');
    expect(html).toContain('Active · Yearly membership');
    expect(html).toContain('Cancel subscription');
  });

  it('warns when Stripe is not configured and blocks checkout', () => {
    const html = render({ plans: { ...PLANS, paymentConfigured: false }, plansLoading: false });
    expect(html).toContain('Stripe is not configured on the server.');
    expect(subscribeButton(html)).toContain('disabled=""');
  });

  it('offers checkout to a trial member', () => {
    const html = render({ plans: PLANS, plansLoading: false, subscription: { status: 'TRIAL', isActive: true } });
    expect(subscribeButton(html)).not.toContain('disabled=""');
    expect(html).not.toContain('role="alert"');
  });

  it('shows a busy, disabled button while checkout starts', () => {
    const html = render({ plans: PLANS, plansLoading: false, saving: true });
    expect(subscribeButton(html)).toContain('disabled=""');
    expect(subscribeButton(html)).toContain('aria-busy="true"');
  });

  it('explains a refused checkout under the button', () => {
    const html = render({
      plans: PLANS,
      plansLoading: false,
      checkoutError: { code: 'PLAN_CHANGE_REQUIRED', status: 409, message: 'backend', accessEndsAt: null },
    });
    expect(html).toContain('role="alert"');
    expect(html).toContain('Change your plan instead of starting a new one.');
  });

  it('does not offer plans the backend marks unavailable', () => {
    const html = render({
      plans: {
        ...PLANS,
        plans: [
          { ...PLANS.plans[0], code: 'MEMBER_MONTHLY', available: true },
          { ...PLANS.plans[1], code: 'MEMBER_YEARLY', available: false },
        ],
      },
      plansLoading: false,
    });
    expect(selectedCycle(html)).toBe('Monthly');
    expect(html).not.toContain('>Yearly<');
  });

  describe('plan change', () => {
    const CODED = {
      ...PLANS,
      plans: [
        { ...PLANS.plans[0], code: 'MEMBER_MONTHLY', available: true },
        { ...PLANS.plans[1], code: 'MEMBER_YEARLY', available: true },
      ],
    };
    const PAID_MONTHLY = { status: 'ACTIVE', isActive: true, plan: 'MONTHLY', planCode: 'MEMBER_MONTHLY' };

    it('offers a switch when the selected plan differs from the paid plan', () => {
      // Only yearly is offered, so the page selects it for a monthly member.
      const html = render({
        plans: { ...CODED, plans: [CODED.plans[1]] },
        plansLoading: false,
        subscription: PAID_MONTHLY,
      });
      expect(html).toContain('Switch to Yearly');
      expect(subscribeButton(html)).not.toContain('disabled=""');
    });

    it('marks the paid plan as current and disables the button', () => {
      const html = render({ plans: CODED, plansLoading: false, subscription: PAID_MONTHLY });
      expect(html).toContain('Current plan');
      expect(subscribeButton(html)).toContain('disabled=""');
    });

    it('offers to keep the plan while a cancellation is scheduled', () => {
      const html = render({
        plans: CODED,
        plansLoading: false,
        subscription: { ...PAID_MONTHLY, status: 'CANCELLED', cancelAtPeriodEnd: true },
      });
      expect(html).toContain('Keep Monthly plan');
      expect(subscribeButton(html)).not.toContain('disabled=""');
    });

    it('is busy and disabled while a change is processing', () => {
      const html = render({ plans: CODED, plansLoading: false, subscription: PAID_MONTHLY, saving: true });
      expect(subscribeButton(html)).toContain('aria-busy="true"');
      expect(subscribeButton(html)).toContain('disabled=""');
    });

    it('shows the pending payment with an invoice link, keeping the current plan', () => {
      const html = render({
        plans: CODED,
        plansLoading: false,
        subscription: PAID_MONTHLY,
        planChange: {
          planCode: 'MEMBER_YEARLY',
          status: 'payment_required',
          proration: null,
          invoiceUrl: 'https://invoice.stripe.com/i/test',
        },
      });
      expect(html).toContain('role="status"');
      expect(html).toContain('Complete the payment to switch to Yearly');
      expect(html).toContain('href="https://invoice.stripe.com/i/test"');
      expect(html).toContain('Pay invoice');
      expect(html).toContain('Current plan');
    });

    it('explains a refused plan change', () => {
      const html = render({
        plans: CODED,
        plansLoading: false,
        subscription: PAID_MONTHLY,
        planChangeError: { code: 'PAYMENT_METHOD_UPDATE_REQUIRED', status: 409, message: 'backend' },
      });
      expect(html).toContain('role="alert"');
      expect(html).toContain("Your last payment didn&#x27;t go through.");
    });
  });

  describe('cancellation', () => {
    const PAID = { status: 'ACTIVE', isActive: true, plan: 'MONTHLY', planCode: 'MEMBER_MONTHLY' };
    const cancelButton = (html) => html.match(/<button type="button"[^>]*>Cancel subscription<\/button>/)?.[0] ?? '';

    it('offers cancellation for an active plan', () => {
      const html = render({ plans: PLANS, plansLoading: false, subscription: PAID });
      expect(cancelButton(html)).not.toContain('disabled=""');
    });

    it('disables cancellation while another change is processing', () => {
      const html = render({ plans: PLANS, plansLoading: false, subscription: PAID, saving: true });
      expect(cancelButton(html)).toContain('disabled=""');
    });

    it('hides cancellation once it is scheduled and shows the access date', () => {
      const html = render({
        plans: PLANS,
        plansLoading: false,
        loading: true,
        subscription: { ...PAID, status: 'CANCELLED', cancelAtPeriodEnd: true, accessEndsAt: '2027-01-15T00:00:00Z' },
      });
      expect(html).not.toContain('Cancel subscription');
      expect(html).toContain('access until 15 Jan 2027');
    });

    it('shows the backend-confirmed outcome with its effective date', () => {
      const confirmed = { status: 'CANCELLED', isActive: true, cancelAtPeriodEnd: true, accessEndsAt: '2027-01-15T00:00:00Z', planCode: 'MEMBER_MONTHLY' };
      const html = render({
        plans: PLANS,
        plansLoading: false,
        subscription: { ...PAID, ...confirmed },
        cancellation: confirmed,
      });
      expect(html).toContain('Subscription cancelled. You keep full access until 15 Jan 2027');
      expect(html).not.toContain('Cancel subscription');
    });

    describe('past due', () => {
      const PAST_DUE = { ...PAID, status: 'PAST_DUE', isActive: false, cancelAtPeriodEnd: false };
      const PAST_DUE_SCHEDULED = { ...PAST_DUE, cancelAtPeriodEnd: true };

      it('offers cancellation while nothing is scheduled', () => {
        const html = render({ plans: PLANS, plansLoading: false, loading: true, subscription: PAST_DUE });
        expect(cancelButton(html)).not.toContain('disabled=""');
        expect(html).toContain('Payment problem — update your payment method to restore access');
      });

      it('hides cancellation right after the backend confirms it', () => {
        const html = render({
          plans: PLANS,
          plansLoading: false,
          subscription: PAST_DUE_SCHEDULED,
          cancellation: { status: 'PAST_DUE', isActive: false, cancelAtPeriodEnd: true, accessEndsAt: null, planCode: 'MEMBER_MONTHLY' },
        });
        expect(html).toContain('won&#x27;t renew');
        expect(html).not.toContain('Cancel subscription');
      });

      it('keeps cancellation hidden after a reload or a later visit', () => {
        const html = render({ plans: PLANS, plansLoading: false, loading: true, subscription: PAST_DUE_SCHEDULED });
        expect(html).not.toContain('Cancel subscription');
        expect(html).toContain('Payment overdue · cancellation scheduled');
      });

      it('follows the backend subscription rather than the last cancel response', () => {
        const html = render({
          plans: PLANS,
          plansLoading: false,
          subscription: PAST_DUE,
          cancellation: { status: 'PAST_DUE', isActive: false, cancelAtPeriodEnd: true, accessEndsAt: null, planCode: 'MEMBER_MONTHLY' },
        });
        expect(html).toContain('Cancel subscription');
      });
    });

    it('explains a refused cancellation', () => {
      const html = render({
        plans: PLANS,
        plansLoading: false,
        subscription: PAID,
        cancelError: { status: 400, code: null, message: 'There is no active subscription to cancel' },
      });
      expect(html).toContain('role="alert"');
      expect(html).toContain('There is no active subscription to cancel');
    });
  });

  it('shows the unavailable message when no plan is sold', () => {
    const html = render({
      plans: { ...PLANS, plans: PLANS.plans.map((plan) => ({ ...plan, available: false })) },
      plansLoading: false,
    });
    expect(html).toContain('Unable to load subscription plans.');
  });
});
