import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import I18nProvider from '@/i18n/I18nProvider';
import AuthLayout from '../AuthLayout';

const render = (path, locale) => {
  const tree = (
    <MemoryRouter initialEntries={[path]}>
      <AuthLayout />
    </MemoryRouter>
  );
  return renderToStaticMarkup(
    locale ? <I18nProvider initialLocale={locale}>{tree}</I18nProvider> : tree,
  );
};

describe('AuthLayout', () => {
  it('defaults to English', () => {
    expect(render('/auth/login')).toContain('New here?');
    expect(render('/auth/register')).toContain('Already have an account?');
  });

  it('renders the French header', () => {
    const login = render('/auth/login', 'fr');
    expect(login).toContain('Pas encore membre ?');
    expect(login).toContain('Rejoindre Lab Unity');
    expect(login).not.toContain('New here?');
    const join = render('/auth/register', 'fr');
    expect(join).toContain('Vous avez déjà un compte ?');
    expect(join).toContain('>Se connecter<');
  });

  it('renders the Dutch header and keeps the language selector', () => {
    const login = render('/auth/login', 'nl');
    expect(login).toContain('Nieuw hier?');
    expect(login).toContain('Word lid van Lab Unity');
    expect(login).toContain('<select');
    expect(render('/auth/register', 'nl')).toContain('Hebt u al een account?');
  });
});
