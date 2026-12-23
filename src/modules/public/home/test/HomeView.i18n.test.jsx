import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { configureStore } from '@reduxjs/toolkit';
import { authReducer } from '@/features/auth';
import I18nProvider from '@/i18n/I18nProvider';
import HomeView from '../pages/HomeView';

const render = (locale, auth = {}) => {
  const store = configureStore({
    reducer: { auth: authReducer },
    preloadedState: { auth: { ...authReducer(undefined, { type: '@@init' }), ...auth } },
  });
  return renderToStaticMarkup(
    <I18nProvider initialLocale={locale}>
      <Provider store={store}>
        <MemoryRouter>
          <HomeView />
        </MemoryRouter>
      </Provider>
    </I18nProvider>,
  );
};

describe('HomeView i18n', () => {
  it('renders French copy for guests', () => {
    const html = render('fr');
    expect(html).toContain('Le réseau professionnel des laboratoires');
    expect(html).toContain('Explorer le réseau');
    expect(html).toContain('Rejoindre Lab Unity');
    expect(html).toContain('Bien plus que des contacts');
    expect(html).toContain('Recherche');
    expect(html).toContain('De la recherche aux opportunités,');
    expect(html).toContain('Inscription gratuite');
    expect(html).toMatch(/href="\/pricing"[^>]*>Tarifs</);
    expect(html).toContain('id="community"');
    expect(html).not.toContain('Join Lab Unity');
    expect(html).not.toContain('Explore Network');
    expect(html).not.toContain('Discover More Than Connections');
  });

  it('renders Dutch copy and member CTAs', () => {
    const html = render('nl', { isAuthenticated: true, user: { id: 's1', role: 'SUPPLIER' } });
    expect(html).toContain('Waar laboratorium\u00ADprofessionals');
    expect(html).toContain('Ontdek het netwerk');
    expect(html).toContain('Naar het dashboard');
    expect(html).toContain('Welkom terug');
    expect(html).toContain('Geverifieerd professioneel netwerk');
    expect(html).not.toContain('Go to Dashboard');
    expect(html).not.toContain('Welcome back');
    expect(html).not.toContain('href="/join"');
  });
});
