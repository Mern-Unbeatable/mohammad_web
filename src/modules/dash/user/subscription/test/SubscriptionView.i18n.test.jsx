import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { configureStore } from '@reduxjs/toolkit';
import I18nProvider from '@/i18n/I18nProvider';
import { userSubscriptionsReducer } from '@/features/dash/user/subscriptions';
import { userProfileReducer } from '@/features/dash/user/profile';
import SubscriptionView from '../pages/SubscriptionView';

const entry = (code, id, tier, price, period, available = true) => ({
  code, id, family: 'MEMBER', tier, label: id, interval: period === 'year' ? 'YEARLY' : 'MONTHLY',
  price, currency: 'EUR', period, vat: null, available,
});

const PLANS = {
  plans: [
    { id: 'monthly', code: 'MEMBER_MONTHLY', label: 'Monthly', price: 19.99, period: 'month', available: true },
    { id: 'yearly', code: 'MEMBER_YEARLY', label: 'Yearly', price: 239.88, period: 'year', available: true },
  ],
  catalogue: [
    entry('MEMBER_MONTHLY', 'monthly', 'BASIC', 19.99, 'month'),
    entry('MEMBER_YEARLY', 'yearly', 'BASIC', 239.88, 'year'),
    entry('MEMBER_STANDARD_MONTHLY', 'standard-monthly', 'STANDARD', 29.99, 'month'),
    entry('MEMBER_STANDARD_YEARLY', 'standard-yearly', 'STANDARD', 359.88, 'year'),
    entry('MEMBER_PREMIUM_MONTHLY', 'premium-monthly', 'PREMIUM', 39.99, 'month'),
    entry('MEMBER_PREMIUM_YEARLY', 'premium-yearly', 'PREMIUM', 479.88, 'year'),
  ],
  paymentConfigured: true,
};

const render = (locale, url = '/subscription') => {
  const store = configureStore({
    reducer: { userSubscriptions: userSubscriptionsReducer, userProfile: userProfileReducer },
    preloadedState: {
      userSubscriptions: {
        ...userSubscriptionsReducer(undefined, { type: '@@init' }),
        plans: PLANS,
        plansLoading: false,
      },
    },
  });
  return renderToStaticMarkup(
    <I18nProvider initialLocale={locale}>
      <Provider store={store}>
        <MemoryRouter initialEntries={[url]}>
          <SubscriptionView />
        </MemoryRouter>
      </Provider>
    </I18nProvider>,
  );
};

describe('SubscriptionView translations', () => {
  it('renders French plan-card chrome', () => {
    const html = render('fr');
    expect(html).toContain('Choisissez votre formule');
    expect(html).toContain('aria-label="Périodicité de facturation"');
    expect(html).toContain('>Mensuel<');
    expect(html).toContain('Fil d&#x27;actualité professionnel');
    expect(html).toContain('Bientôt...');
    expect(html).not.toContain('Choose your plan');
    expect(html).not.toContain('Professional Feed');
    expect(html).not.toContain('Upcoming...');
  });

  it('renders Dutch classic plan details', () => {
    const html = render('nl', '/subscription?layout=classic&plan=standard');
    expect(html).toContain('Kies uw abonnement');
    expect(html).toContain('Details van Standard');
    expect(html).toContain('Bedrijfspagina');
    expect(html).toContain('Hulp nodig?');
    expect(html).toContain('Abonneren — €29.99 / maand');
    expect(html).not.toContain('Standard plan details');
    expect(html).not.toContain('Need help?');
    expect(html).not.toContain('/ month');
  });
});
