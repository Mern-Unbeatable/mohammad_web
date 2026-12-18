import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import I18nProvider from '@/i18n/I18nProvider';
import AboutView from '../pages/AboutView';

const render = (locale) =>
  renderToStaticMarkup(
    <I18nProvider initialLocale={locale}>
      <MemoryRouter>
        <AboutView />
      </MemoryRouter>
    </I18nProvider>,
  );

describe('AboutView i18n', () => {
  it('renders English by default', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <AboutView />
      </MemoryRouter>,
    );
    expect(html).toContain('The professional network built for the laboratory industry');
    expect(html).toContain('The service is operated by Global Medical Transport SRL');
  });

  it('renders French copy', () => {
    const html = render('fr');
    expect(html).toContain('Le réseau professionnel conçu pour le secteur des laboratoires');
    expect(html).toContain('Le service est exploité par Global Medical Transport SRL');
    expect(html).toContain('Pourquoi les équipes font confiance à Lab Unity');
    expect(html).toContain('TVA BE 1021.030.215');
    expect(html).toContain('Nous contacter');
    expect(html).not.toContain('Contact us');
    expect(html).not.toContain('Why teams trust Lab Unity');
  });

  it('renders Dutch copy', () => {
    const html = render('nl');
    expect(html).toContain('Het professionele netwerk voor de laboratoriumsector');
    expect(html).toContain('Waarom teams Lab Unity vertrouwen');
    expect(html).toContain('KBO 1021.030.215');
    expect(html).toContain('Gratis lid worden');
    expect(html).not.toContain('Join free');
  });
});
