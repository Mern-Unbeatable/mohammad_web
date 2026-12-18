import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import I18nProvider from '@/i18n/I18nProvider';
import { translate } from '@/i18n';
import PrivacyPolicyView from '../pages/PrivacyPolicyView';
import TermsOfServiceView from '../pages/TermsOfServiceView';
import { LEGAL_CONTENT, getLegalContent } from '../content';
import { LEGAL_LAST_UPDATED, LEGAL_TRANSLATION_STATUS } from '../constant/constants';

const render = (element, locale) =>
  renderToStaticMarkup(
    <I18nProvider initialLocale={locale}>
      <MemoryRouter>{element}</MemoryRouter>
    </I18nProvider>,
  );

const sectionIds = (html) =>
  [...html.matchAll(/<section id="([^"]+)"/g)].map((match) => match[1]);

const DOCS = [
  ['terms', TermsOfServiceView],
  ['privacy', PrivacyPolicyView],
];

describe('legal translation status', () => {
  it('flags FR and NL as pending legal review', () => {
    expect(LEGAL_TRANSLATION_STATUS).toEqual({
      fr: 'pending-legal-review',
      nl: 'pending-legal-review',
    });
  });

  it('falls back to English content for unknown locales', () => {
    expect(getLegalContent('de')).toBe(LEGAL_CONTENT.en);
    expect(getLegalContent(undefined)).toBe(LEGAL_CONTENT.en);
  });

  it('keeps the English last-updated date in sync with the constant', () => {
    expect(translate('en', 'legal.hero.lastUpdatedDate')).toBe(LEGAL_LAST_UPDATED);
  });
});

describe.each(DOCS)('%s structure parity', (doc) => {
  const english = LEGAL_CONTENT.en[doc];

  it.each(['fr', 'nl'])('%s has the same section ids, in order, as English', (locale) => {
    const localized = LEGAL_CONTENT[locale][doc];
    expect(localized.map(({ id }) => id)).toEqual(english.map(({ id }) => id));
    localized.forEach(({ heading, content }) => {
      expect(heading.trim()).not.toBe('');
      expect(content).toBeTruthy();
    });
  });

  it.each(['fr', 'nl'])('%s renders the same anchors, links and emails as English', (locale) => {
    const View = DOCS.find(([name]) => name === doc)[1];
    const enHtml = render(<View />, 'en');
    const html = render(<View />, locale);
    expect(sectionIds(html)).toEqual(sectionIds(enHtml));
    const hrefs = (markup) => [...markup.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
    expect(hrefs(html)).toEqual(hrefs(enHtml));
  });
});

describe.each(DOCS)('%s page per locale', (doc) => {
  const View = DOCS.find(([name]) => name === doc)[1];

  it('English shows the English title and no review notice', () => {
    const html = render(<View />, 'en');
    expect(html).toContain(`>${translate('en', `legal.${doc}.title`)}</h1>`);
    expect(html).not.toContain('role="note"');
    expect(html).not.toContain('pending-legal-review');
  });

  it.each([
    ['fr', 'Dernière mise à jour : 26 novembre 2026', 'Lire la version anglaise'],
    ['nl', 'Laatst bijgewerkt: 26 november 2026', 'Engelse versie lezen'],
  ])('%s shows the localized title, date and review notice', (locale, lastUpdated, switchLabel) => {
    const html = render(<View />, locale);
    const title = translate(locale, `legal.${doc}.title`);
    expect(title).not.toBe(translate('en', `legal.${doc}.title`));
    expect(html).toContain(`>${title}</h1>`);
    expect(html).toContain(lastUpdated);
    expect(html).toContain('role="note"');
    expect(html).toContain('data-translation-status="pending-legal-review"');
    expect(html).toContain(translate(locale, 'legal.notice.title'));
    expect(html).toMatch(new RegExp(`<button type="button"[^>]*>${switchLabel}</button>`));
    expect(html).toContain(
      translate(locale, 'legal.toc.count', { count: LEGAL_CONTENT.en[doc].length }),
    );
    expect(html).not.toContain('Last updated');
    expect(html).not.toContain('On this page');
    expect(html).not.toContain('Also read');
  });
});

describe('localized section headings', () => {
  it('renders French and Dutch section bodies', () => {
    const frTerms = render(<TermsOfServiceView />, 'fr');
    expect(frTerms).toContain('Exploitant et champ d’application');
    expect(frTerms).toContain('Banque-Carrefour des Entreprises');
    expect(frTerms).not.toContain('Operator and scope');

    const nlPrivacy = render(<PrivacyPolicyView />, 'nl');
    expect(nlPrivacy).toContain('verwerkingsverantwoordelijke');
    expect(nlPrivacy).not.toContain('Who processes your data?');
  });
});
