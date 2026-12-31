import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { configureStore } from '@reduxjs/toolkit';
import { authReducer } from '@/features/auth';
import I18nProvider from '@/i18n/I18nProvider';
import { translate } from '@/i18n';
import LoginView from '../login/pages/LoginView';
import SuspensionNotice from '../login/components/SuspensionNotice';
import RegisterView from '../register/pages/RegisterView';
import RegisterDetailsStep from '../register/components/RegisterDetailsStep';
import ForgotPasswordView from '../forgot-password/pages/ForgotPasswordView';
import LinkSentState from '../forgot-password/components/LinkSentState';
import ResetPasswordView from '../reset-password/pages/ResetPasswordView';
import ResetPasswordForm from '../reset-password/components/form/ResetPasswordForm';
import CheckErrorState from '../reset-password/components/states/CheckErrorState';
import DoneState from '../reset-password/components/states/DoneState';
import ContactSupportView from '../contact-support/pages/ContactSupportView';
import { buildMailto } from '../contact-support/utils/supportMail';
import { resendLabel } from '../forgot-password/utils/cooldown';

const render = (locale, element, entry = '/') => {
  const store = configureStore({ reducer: { auth: authReducer } });
  return renderToStaticMarkup(
    <I18nProvider initialLocale={locale}>
      <Provider store={store}>
        <MemoryRouter initialEntries={[entry]}>{element}</MemoryRouter>
      </Provider>
    </I18nProvider>,
  );
};

const decode = (html) => html.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');

describe('login (fr / nl)', () => {
  it('renders French copy', () => {
    const html = decode(render('fr', <LoginView />, '/auth/login'));
    expect(html).toContain('Ravi de vous revoir');
    expect(html).toContain('Adresse e-mail');
    expect(html).toContain('Mot de passe oublié ?');
    expect(html).toContain('Rester connecté');
    expect(html).toContain('>Se connecter<');
    expect(html).toContain('Pas encore membre ?');
    expect(html).toContain('Rejoindre Lab Unity');
    expect(html).toContain('Accueil');
    expect(html).toContain('aria-label="Afficher le mot de passe"');
    expect(html).not.toContain('Welcome back');
    expect(html).not.toContain('Keep me signed in');
  });

  it('renders Dutch copy', () => {
    const html = render('nl', <LoginView />, '/auth/login');
    expect(html).toContain('Welkom terug');
    expect(html).toContain('E-mailadres');
    expect(html).toContain('Wachtwoord vergeten?');
    expect(html).toContain('>Aanmelden<');
    expect(html).toContain('Nieuw hier?');
    expect(html).toContain('Word lid van Lab Unity');
    expect(html).toContain('Home');
    expect(html).not.toContain('Sign In');
  });

  it('translates the suspension notice and keeps the reason as given', () => {
    const html = decode(render('fr', <SuspensionNotice reason="Spam" email="ana@lab.eu" />));
    expect(html).toContain('Compte suspendu');
    expect(html).toContain('Votre compte a été suspendu pour le motif suivant : Spam');
    expect(html).toContain('Contacter le support');
    expect(html).not.toContain('Account suspended');
  });
});

describe('register (fr / nl)', () => {
  it('renders French labels, options and terms while keeping option values', () => {
    const html = decode(render('fr', <RegisterView />, '/auth/register'));
    expect(html).toContain('Rejoindre Lab Unity');
    expect(html).toContain('Sécurisez votre compte');
    expect(html).toContain('Adresse e-mail');
    expect(html).toContain('Mot de passe');
    expect(html).toContain('Utilisez au moins 8 caractères');
    expect(html).not.toContain('Coordonnées');
    expect(html).not.toContain('Prénom');
    expect(html).toContain('Continuer');
    expect(html).toContain('Vous avez déjà un compte ?');
    expect(html).toContain('>Se connecter<');
    expect(html).toContain('Accueil');
    expect(translate('en', 'auth.layout.signIn')).toBe('Login');
    expect(decode(render('en', <RegisterView />, '/auth/register'))).toContain('>Login<');
    expect(decode(render('en', <RegisterView />, '/auth/register'))).not.toContain('Sign In');
    expect(html).toContain('disabled');
    expect(html).not.toContain('First Name');
    expect(html).not.toContain('Terms of Use and Sale');
    expect(translate('fr', 'auth.register.fields.firstName')).toBe('Prénom');
    expect(translate('fr', 'auth.register.terms.termsLink')).toBe(
      "Conditions générales d'utilisation et de vente",
    );
    expect(translate('fr', 'auth.register.submit')).toBe(
      "Commencer mon année d'essai gratuite",
    );
    expect(translate('fr', 'auth.shared.passwordRules')).toContain(
      'Utilisez au moins 8 caractères',
    );
  });

  it('renders Dutch labels and country names', () => {
    const html = render('nl', <RegisterView />, '/auth/register');
    expect(html).toContain('Word lid van Lab Unity');
    expect(html).toContain('Beveilig uw account');
    expect(html).toContain('E-mailadres');
    expect(html).toContain('1 JAAR GRATIS');
    expect(html).not.toContain('Contactgegevens');
    expect(html).not.toContain('Voornaam');
    expect(html).toContain('Doorgaan');
    expect(html).toContain('Hebt u al een account?');
    expect(html).toContain('Aanmelden');
    expect(html).toContain('Home');
    expect(html).toContain('disabled');
    expect(html).not.toContain('Start 1 Year Free Trial');
    expect(translate('nl', 'auth.register.fields.firstName')).toBe('Voornaam');
    expect(translate('nl', 'auth.register.countries.netherlands')).toBe('Nederland');
    expect(translate('nl', 'auth.register.terms.privacyLink')).toBe('Privacybeleid');
  });

  it.each([
    ['en', '(optional)'],
    ['fr', '(facultatif)'],
    ['nl', '(optioneel)'],
  ])('marks the phone number as optional (%s)', (locale, label) => {
    const html = render(locale, <RegisterDetailsStep phone="" professionalInfo="" />);
    const input = (id) => html.match(new RegExp(`<input[^>]*id="${id}"[^>]*>`))[0];
    expect(html).toContain(label);
    expect(input('phone')).not.toContain('required');
    expect(input('firstName')).toContain('required');
  });
});

describe('forgot password (fr / nl)', () => {
  it('renders the French form', () => {
    const html = decode(render('fr', <ForgotPasswordView />, '/auth/forgot-password'));
    expect(html).toContain('Mot de passe oublié ?');
    expect(html).toContain('Envoyer le lien de réinitialisation');
    expect(html).toContain('Retour à la connexion');
    expect(html).not.toContain('Send reset link');
  });

  it('renders the Dutch sent state with the cooldown', () => {
    const html = render(
      'nl',
      <LinkSentState email="ana@lab.eu" loading={false} secondsLeft={42} />,
    );
    expect(html).toContain('Als er een account bestaat voor');
    expect(html).toContain('ana@lab.eu');
    expect(html).toContain('verstuur de link opnieuw over 42 s');
    expect(html).toContain('Een ander e-mailadres gebruiken');
    expect(html).not.toContain('resend the link');
  });

  it('accepts a translator for the resend label', () => {
    const fr = (key, vars) => translate('fr', key, vars);
    expect(resendLabel({ loading: false, secondsLeft: 5 }, fr)).toBe('renvoyez le lien dans 5 s');
  });
});

describe('reset password (fr / nl)', () => {
  it('renders the French missing-link state', () => {
    const html = decode(render('fr', <ResetPasswordView />, '/auth/reset-password'));
    expect(html).toContain('Lien invalide ou expiré');
    expect(html).toContain('invalide ou incomplet');
    expect(html).toContain('Demander un nouveau lien');
    expect(html).not.toContain('Link invalid or expired');
  });

  it('renders the Dutch checking state, form and done state', () => {
    const checking = render('nl', <ResetPasswordView />, `/auth/reset-password?token=${'a'.repeat(64)}`);
    expect(checking).toContain('Uw resetlink wordt gecontroleerd…');
    expect(checking).toContain('Link wordt gecontroleerd…');

    const form = render('nl', <ResetPasswordForm password="" confirmPassword="" loading expiry="14:30" />);
    expect(form).toContain('Nieuw wachtwoord');
    expect(form).toContain('Wachtwoord wordt opnieuw ingesteld…');
    expect(form).toContain('Deze link is geldig tot 14:30.');
    expect(form).not.toContain('New Password');

    expect(render('nl', <DoneState />)).toContain('Verder naar aanmelden');
  });

  it('translates the check-failed fallback but keeps a server message', () => {
    expect(decode(render('fr', <CheckErrorState message="" />))).toContain(
      "Une erreur s'est produite. Veuillez réessayer.",
    );
    expect(render('fr', <CheckErrorState message="Server says no" />)).toContain('Server says no');
  });
});

describe('contact support (fr / nl)', () => {
  it('renders the French general page', () => {
    const html = decode(render('fr', <ContactSupportView />, '/auth/contact-support'));
    expect(html).toContain('Contacter le support');
    expect(html).toContain('Nous sommes là pour vous aider avec votre compte Lab Unity.');
    expect(html).toContain('Une brève description de votre demande');
    expect(html).toContain('aria-label="Copier l\'adresse e-mail du support"');
    expect(html).toContain('support@labunity.com');
    expect(html).not.toContain('Email support');
  });

  it('renders the Dutch suspension appeal', () => {
    const html = render('nl', <ContactSupportView />, {
      pathname: '/auth/contact-support',
      state: { suspended: true, email: 'ana@lab.eu', reason: 'Spam' },
    });
    expect(html).toContain('Account opgeschort');
    expect(html).toContain('Account: ana@lab.eu');
    expect(html).toContain('Reden: Spam');
    expect(html).toContain('Waarom u vindt dat de opschorting opnieuw moet worden bekeken');
    expect(html).not.toContain('Account suspended');
  });

  it('builds a localized mailto', () => {
    const nl = (key, vars) => translate('nl', key, vars);
    const params = new URLSearchParams(buildMailto({ email: 'ana@lab.eu', reason: 'Spam' }, nl).split('?')[1]);
    expect(params.get('subject')).toBe('Bezwaar tegen opschorting van mijn account');
    expect(params.get('body')).toContain('Mijn account (ana@lab.eu) is opgeschort.');
    expect(params.get('body')).toContain('Getoonde reden: Spam');
  });
});
