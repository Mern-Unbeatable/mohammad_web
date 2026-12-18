import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { configureStore } from '@reduxjs/toolkit';
import I18nProvider from '@/i18n/I18nProvider';
import { translate } from '@/i18n';
import { userSubscriptionsReducer } from '@/features/dash/user/subscriptions';
import CycleToggle from '@/modules/dash/user/subscription/components/plans/CycleToggle';
import PlanPricePanel from '@/modules/dash/user/subscription/components/plans/PlanPricePanel';
import PlanFeaturesPanel from '@/modules/dash/user/subscription/components/plans/PlanFeaturesPanel';
import PricingView from '../pages/PricingView';
import { pricingAction } from '../utils/pricingAction';

const entry = (code, id, tier, price, period, extra = {}) => ({
  code, id, family: 'MEMBER', tier, label: tier, interval: period === 'year' ? 'YEARLY' : 'MONTHLY',
  price, currency: 'EUR', period, vat: 'EXCLUSIVE', vatRatePercent: 21, available: true, ...extra,
});

const PLANS = {
  plans: [],
  catalogue: [
    entry('MEMBER_MONTHLY', 'monthly', 'BASIC', 19.99, 'month', { priceInclVat: 24.19 }),
    entry('MEMBER_YEARLY', 'yearly', 'BASIC', 239.88, 'year'),
    entry('MEMBER_STANDARD_MONTHLY', 'standard-monthly', 'STANDARD', 29.99, 'month'),
    entry('MEMBER_PREMIUM_MONTHLY', 'premium-monthly', 'PREMIUM', 39.99, 'month', { available: false }),
  ],
  tax: { automatic: true, ratePercent: 21 },
  trialDays: 365,
  paymentConfigured: true,
};

const render = (locale, plans = PLANS) => {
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
    <I18nProvider initialLocale={locale}>
      <Provider store={store}>
        <MemoryRouter initialEntries={['/pricing']}>
          <PricingView />
        </MemoryRouter>
      </Provider>
    </I18nProvider>,
  );
};

const ENGLISH_CARD_COPY = [
  'Choose your plan',
  'Pick the plan that fits you. Upgrade or downgrade at any time.',
  'aria-label="Billing interval"',
  '>Monthly<',
  '>Yearly<',
  'billed monthly',
  'Not on sale yet',
  'No long-term commitment. Cancel anytime.',
  'Excl. VAT',
  'aria-label="Basic plan"',
  '/ month',
];

describe('PricingView translations', () => {
  it('renders French pricing chrome', () => {
    const html = render('fr');
    expect(html).toContain("Les nouveaux membres profitent d&#x27;un essai gratuit d&#x27;un an.");
    expect(html).toContain('Comparer les formules');
    expect(html).toContain('Fil d&#x27;actualité professionnel');
    expect(html).toContain('Page entreprise');
    expect(html).toContain('En option');
    expect(html).toContain('aria-label="Non inclus"');
    expect(html).toContain('Commencer');
    expect(html).toContain('Bientôt disponible');
    expect(html).toContain('€19.99');
    expect(html).not.toContain('Compare plans');
    expect(html).not.toContain('Professional Feed');
    expect(html).not.toContain('Get started');
    expect(html).not.toContain('Coming soon');
  });

  it('renders the French header, interval switch and plan cards', () => {
    const html = render('fr');
    expect(html).toContain('Choisissez votre formule');
    expect(html).toContain('aria-label="Périodicité de facturation"');
    expect(html).toContain('>Mensuel<');
    expect(html).toContain('>Annuel<');
    expect(html).toContain('aria-label="Formule Basic"');
    expect(html).toContain('Lab Unity Basic, facturé mensuellement');
    expect(html).toContain('Pas encore disponible');
    expect(html).toContain('Hors TVA · €24.19 TVA 21 % comprise');
    expect(html).toContain('Sans engagement. Résiliable à tout moment.');
    expect(html).toContain('/ mois');
    for (const english of ENGLISH_CARD_COPY) expect(html).not.toContain(english);
  });

  it('renders Dutch pricing chrome', () => {
    const html = render('nl');
    expect(html).toContain('Nieuwe leden starten met een gratis proefperiode van 1 jaar.');
    expect(html).toContain('Abonnementen vergelijken');
    expect(html).toContain('Professionele feed');
    expect(html).toContain('Onbeperkt');
    expect(html).toContain('/maand');
    expect(html).toContain('Aan de slag');
    expect(html).toContain('Binnenkort beschikbaar');
    expect(html).not.toContain('Compare plans');
    expect(html).not.toContain('Unlimited');
    expect(html).not.toContain('Get started');
  });

  it('renders the Dutch header, interval switch and plan cards', () => {
    const html = render('nl');
    expect(html).toContain('Kies uw abonnement');
    expect(html).toContain('aria-label="Facturatieperiode"');
    expect(html).toContain('>Maandelijks<');
    expect(html).toContain('>Jaarlijks<');
    expect(html).toContain('Lab Unity Standard, maandelijks gefactureerd');
    expect(html).toContain('Nog niet beschikbaar');
    expect(html).toContain('Excl. btw · €24.19 incl. 21% btw');
    expect(html).toContain('/ maand');
    for (const english of ENGLISH_CARD_COPY) expect(html).not.toContain(english);
  });

  it('keeps the English VAT note and card copy by default', () => {
    const html = render('en');
    expect(html).toContain('Excl. VAT · €24.19 incl. 21% VAT');
    expect(html).toContain('Lab Unity Basic, billed monthly');
    expect(html).toContain('aria-label="Billing interval"');
  });

  it('pricingAction uses the given translator', () => {
    const t = (key) => `[${key}]`;
    expect(pricingAction({ isAuthenticated: false }, t).label).toBe('[pricing.actions.getStarted]');
    expect(pricingAction({ isAuthenticated: true, isUser: true }, t).label).toBe('[pricing.actions.choosePlan]');
  });
});

describe('single-plan panels accept translated labels', () => {
  const plan = { id: 'monthly', tierLabel: 'Basic', price: '€19.99', period: 'month', label: 'Monthly' };
  const t = (key, vars) => translate('fr', key, vars);

  it('PlanPricePanel keeps English by default and renders given labels', () => {
    const english = renderToStaticMarkup(<PlanPricePanel plan={plan} subscribeLabel="Go" />);
    expect(english).toContain('Lab Unity Basic');
    expect(english).toContain('Secure payment');
    expect(english).toContain('No commitment — Cancel anytime from settings');

    const french = renderToStaticMarkup(
      <PlanPricePanel
        plan={{ ...plan, tierLabel: null }}
        subscribeLabel="Go"
        labels={{
          membershipBadge: t('pricing.panel.membershipBadge'),
          per: (period) => t(`pricing.periods.${period}`),
          noCommitment: t('pricing.tierCards.noCommitment'),
          perks: t('pricing.panel.perks'),
          footer: t('pricing.panel.footer'),
        }}
      />,
    );
    expect(french).toContain('Abonnement Lab Unity');
    expect(french).toContain('/ mois');
    expect(french).toContain('Paiement sécurisé');
    expect(french).toContain('Facture fournie');
    expect(french).toContain('Sans engagement — résiliable à tout moment depuis les paramètres');
    expect(french).not.toContain('Secure payment');
    expect(french).not.toContain('Lab Unity Membership');
  });

  it('PlanFeaturesPanel and CycleToggle render translated labels', () => {
    const features = renderToStaticMarkup(
      <MemoryRouter>
        <PlanFeaturesPanel features={[]} showHelp={false} everythingIncludedLabel="Alles inbegrepen" />
      </MemoryRouter>,
    );
    expect(features).toContain('Alles inbegrepen');
    expect(features).not.toContain('Everything Included');

    const toggle = renderToStaticMarkup(
      <CycleToggle planOptions={{ monthly: { ...plan, intervalLabel: 'Maandelijks' } }} cycle="monthly" onChange={() => {}} />,
    );
    expect(toggle).toContain('Maandelijks');
  });
});
