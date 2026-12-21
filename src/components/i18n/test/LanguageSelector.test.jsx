import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import I18nProvider from '@/i18n/I18nProvider';
import LanguageSelector from '../LanguageSelector';

const render = (locale) =>
  renderToStaticMarkup(
    <I18nProvider initialLocale={locale}>
      <MemoryRouter>
        <LanguageSelector />
      </MemoryRouter>
    </I18nProvider>,
  );

describe('LanguageSelector', () => {
  it('lists every language by its own name', () => {
    const html = render('en');
    expect(html).toContain('English');
    expect(html).toContain('Français');
    expect(html).toContain('Nederlands');
  });

  it('marks the active locale and labels the control in that language', () => {
    const fr = render('fr');
    expect(fr).toMatch(/<option value="fr" lang="fr" selected="">/);
    expect(fr).toContain('Choisir la langue');

    const nl = render('nl');
    expect(nl).toMatch(/<option value="nl" lang="nl" selected="">/);
    expect(nl).toContain('Taal kiezen');
  });

  it('has an accessible label tied to the select', () => {
    const html = render('en');
    const id = html.match(/<select id="([^"]+)"/)?.[1];
    expect(id).toBeTruthy();
    expect(html).toContain(`for="${id}"`);
  });
});
