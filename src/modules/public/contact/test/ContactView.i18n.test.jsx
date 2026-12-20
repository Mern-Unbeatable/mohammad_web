import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import I18nProvider from '@/i18n/I18nProvider';
import { translate } from '@/i18n';
import ContactView from '../pages/ContactView';
import { EMPTY_CONTACT_FORM } from '../constant/constants';
import { validateContactForm } from '../utils/contactForm';

const render = (locale) =>
  renderToStaticMarkup(
    <I18nProvider initialLocale={locale}>
      <ContactView />
    </I18nProvider>,
  );

const filled = {
  ...EMPTY_CONTACT_FORM,
  fullName: 'Jane Doe',
  email: 'jane@example.com',
  message: 'The marketplace upload fails for me.',
};

describe('ContactView i18n', () => {
  it('renders French labels and keeps inquiry values', () => {
    const html = render('fr');
    expect(html).toContain('Prenez contact avec notre équipe');
    expect(html).toContain('Nom complet');
    expect(html).toContain('Adresse e-mail');
    expect(html).toContain('(facultatif)');
    expect(html).toContain('Envoyer le message');
    expect(html).toContain('<option value="technical">Assistance technique</option>');
    expect(html).toContain('info@labunity.be');
    expect(html).not.toContain('Send message');
    expect(html).not.toContain('Full Name');
  });

  it('renders Dutch labels', () => {
    const html = render('nl');
    expect(html).toContain('Neem contact op met ons team');
    expect(html).toContain('Volledige naam');
    expect(html).toContain('E-mailadres');
    expect(html).toContain('Bericht versturen');
    expect(html).toContain('<option value="membership">Lidmaatschap</option>');
    expect(html).not.toContain('Inquiry Type');
  });

  it('translates validation messages when given a locale-bound t', () => {
    const fr = (key, vars) => translate('fr', key, vars);
    const nl = (key, vars) => translate('nl', key, vars);
    expect(validateContactForm({ ...filled, fullName: ' ' }, fr)).toBe(
      'Veuillez indiquer votre nom complet.',
    );
    expect(validateContactForm({ ...filled, message: 'Hi' }, nl)).toBe(
      'Uw bericht moet minstens 10 tekens bevatten.',
    );
    expect(validateContactForm(filled, fr)).toBe('');
  });
});
