import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { configureStore } from '@reduxjs/toolkit';
import I18nProvider from '@/i18n/I18nProvider';
import Pagination from '@/components/common/Pagination/Pagination';
import GeneralPostCard from '@/components/data-display/GeneralPostCard/GeneralPostCard';
import PublicGeneralView from '../pages/PublicGeneralView';
import GuestAuthPrompt from '../components/GuestAuthPrompt';
import GuestConversationPrompt from '../components/GuestConversationPrompt';
import GuestLoadMore from '../components/GuestLoadMore';
import GuestSignInCard from '../components/GuestSignInCard';
import { ogLocaleFor } from '../utils/ogLocale';
import { localizePostDates, toPublicPostModel } from '../utils/postDates';
import PublicGeneralPostDetailView from '../pages/PublicGeneralPostDetailView';

const detailState = vi.hoisted(() => ({ current: null }));
vi.mock('../hooks/usePublicGeneralPostDetail', () => ({
  usePublicGeneralPostDetail: () => detailState.current,
}));

const LOADED_DETAIL = {
  postId: 'p1',
  loading: false,
  notFound: false,
  guestBlocked: false,
  isAuthenticated: true,
  user: { id: 'u1' },
  share: () => {},
  post: {
    id: 'p1',
    type: 'document',
    title: 'API title',
    summary: 'Summary',
    body: ['Body'],
    image: '',
    documentUrl: 'https://example.com/doc.pdf',
    category: 'Lab',
    publishedAt: '2026-03-05T12:00:00Z',
    date: 'March 5, 2026',
    displayDate: 'March 2026',
    author: { id: 'u1', firstName: 'Ann', lastName: 'Lee' },
  },
  related: [
    { id: 'p2', type: 'news', title: 'Related API title', image: '', publishedAt: '2026-02-01T12:00:00Z' },
  ],
};

const renderDetail = (locale, state) => {
  detailState.current = state;
  return render(locale, <PublicGeneralPostDetailView />);
};

const ENGLISH_DETAIL_COPY = [
  'Related posts',
  '>Download<',
  'Share<',
  '(You)',
  'View profile',
  'View Ann Lee&#x27;s profile',
  '>News<',
  'March 2026',
];

const render = (locale, node) =>
  renderToStaticMarkup(
    <I18nProvider initialLocale={locale}>
      <MemoryRouter>{node}</MemoryRouter>
    </I18nProvider>,
  );

const renderListView = (locale) => {
  const store = configureStore({
    reducer: { auth: () => ({ user: null, isAuthenticated: false, sessionReady: true }) },
  });
  return render(
    locale,
    <Provider store={store}>
      <PublicGeneralView />
    </Provider>,
  );
};

const guestComponents = (
  <>
    <GuestAuthPrompt />
    <GuestConversationPrompt />
    <GuestLoadMore />
    <GuestSignInCard />
  </>
);

describe('PublicGeneralView translations', () => {
  it('keeps English by default', () => {
    const html = renderListView('en');
    expect(html).toContain('General posts');
    expect(html).toContain('Preview the latest news and documents from the Lab Unity community.');
    expect(html).toContain('>All<');
  });

  it('renders the French hero and category pills', () => {
    const html = renderListView('fr');
    expect(html).toContain('Publications générales');
    expect(html).toContain('Communauté');
    expect(html).toContain('Inscrivez-vous');
    expect(html).toContain('gratuitement pour accéder à toute la bibliothèque.');
    expect(html).toContain('Filtrer');
    for (const label of ['>Toutes<', '>Actualités<', '>Documents<']) expect(html).toContain(label);
    expect(html).not.toContain('General posts');
    expect(html).not.toContain('>All<');
  });

  it('renders the Dutch hero and category pills', () => {
    const html = renderListView('nl');
    expect(html).toContain('Algemene berichten');
    expect(html).toContain('Registreer u');
    for (const label of ['>Alle<', '>Nieuws<', '>Documenten<']) expect(html).toContain(label);
    expect(html).toContain('gratis om de volledige bibliotheek te ontgrendelen.');
    expect(html).not.toContain('General posts');
    expect(html).not.toContain('>All<');
  });
});

describe('PublicGeneralPostDetailView translations', () => {
  it('keeps English by default', () => {
    const html = renderDetail('en', LOADED_DETAIL);
    expect(html).toContain('Related posts');
    expect(html).toContain('>Download<');
    expect(html).toContain('(You)');
    expect(html).toContain('View Ann Lee&#x27;s profile');
  });

  it('renders French detail chrome around the API content', () => {
    const html = renderDetail('fr', LOADED_DETAIL);
    expect(html).toContain('API title');
    expect(html).toContain('Publications similaires');
    expect(html).toContain('>Télécharger<');
    expect(html).toContain('Partager');
    expect(html).toContain('(Vous)');
    expect(html).toContain('>Voir le profil<');
    expect(html).toContain('aria-label="Voir le profil de Ann Lee"');
    expect(html).toContain('>Actualité<');
    expect(html).toContain('Publié par');
    expect(html).toContain('mars 2026');
    for (const english of ENGLISH_DETAIL_COPY) expect(html).not.toContain(english);
  });

  it('renders Dutch detail chrome', () => {
    const html = renderDetail('nl', LOADED_DETAIL);
    expect(html).toContain('Gerelateerde berichten');
    expect(html).toContain('>Downloaden<');
    expect(html).toContain('Delen');
    expect(html).toContain('(U)');
    expect(html).toContain('>Profiel bekijken<');
    expect(html).toContain('>Nieuws<');
    expect(html).toContain('Geplaatst door');
    for (const english of ENGLISH_DETAIL_COPY) expect(html).not.toContain(english);
  });

  it('translates the not-found page', () => {
    const fr = renderDetail('fr', { ...LOADED_DETAIL, notFound: true });
    expect(fr).toContain('Erreur 404');
    expect(fr).toContain('Page introuvable');
    expect(fr).toContain('Retour à l&#x27;accueil');
    expect(fr).not.toContain('Page not found');

    const nl = renderDetail('nl', { ...LOADED_DETAIL, notFound: true });
    expect(nl).toContain('Pagina niet gevonden');
    expect(nl).toContain('Terug naar de startpagina');
    expect(nl).not.toContain('Back to home');
  });
});

describe('guest prompts translations', () => {
  it('renders French guest gates', () => {
    const html = render('fr', guestComponents);
    expect(html).toContain('Poursuivez votre lecture sur Lab Unity');
    expect(html).toContain('Connectez-vous pour participer à la discussion');
    expect(html).toContain('Fin de l&#x27;aperçu gratuit');
    expect(html).toContain('Voir plus');
    expect(html).toContain('S&#x27;inscrire');
    expect(html).toContain('Se connecter');
    expect(html).not.toContain('Log in');
    expect(html).not.toContain('Sign up');
    expect(html).not.toContain('Load more');
  });

  it('renders Dutch guest gates', () => {
    const html = render('nl', guestComponents);
    expect(html).toContain('Lees verder op Lab Unity');
    expect(html).toContain('Hier eindigt het gratis voorproefje');
    expect(html).toContain('Meer laden');
    expect(html).toContain('Registreren');
    expect(html).toContain('Aanmelden');
    expect(html).not.toContain('Log in');
    expect(html).not.toContain('Free preview ends here');
  });

  it('keeps caller-provided prompt copy', () => {
    const html = render('fr', <GuestAuthPrompt title="Titre" message="Message" />);
    expect(html).toContain('>Titre<');
    expect(html).toContain('>Message<');
  });
});

describe('shared component labels', () => {
  it('Pagination keeps English defaults and accepts labels', () => {
    const english = renderToStaticMarkup(<Pagination page={1} totalPages={3} />);
    expect(english).toContain('aria-label="Pagination"');
    expect(english).toContain('aria-label="Page 2"');

    const french = renderToStaticMarkup(
      <Pagination
        page={1}
        totalPages={3}
        labels={{ nav: 'Pagination', next: 'Page suivante', page: (n) => `Page n° ${n}` }}
      />,
    );
    expect(french).toContain('aria-label="Page suivante"');
    expect(french).toContain('aria-label="Page n° 2"');
    expect(french).toContain('aria-label="First page"');
  });

  it('GeneralPostCard badge defaults to English and accepts type labels', () => {
    const post = { id: '1', type: 'news', title: 'T', summary: '', date: 'd', image: '' };
    const english = renderToStaticMarkup(
      <MemoryRouter>
        <GeneralPostCard post={post} />
      </MemoryRouter>,
    );
    expect(english).toContain('>News<');
    const dutch = renderToStaticMarkup(
      <MemoryRouter>
        <GeneralPostCard post={post} typeLabels={{ news: 'Nieuws', document: 'Document' }} />
      </MemoryRouter>,
    );
    expect(dutch).toContain('>Nieuws<');
  });
});

describe('post dates and SEO locale', () => {
  it('formats public post dates with the active date locale', () => {
    const post = toPublicPostModel({ id: '1', type: 'NEWS', title: 'T', date: '2026-03-05T12:00:00Z' });
    expect(localizePostDates(post, 'fr-BE').date).toBe('5 mars 2026');
    expect(localizePostDates(post, 'nl-BE').displayDate).toBe('maart 2026');
    expect(localizePostDates(post, 'en-GB').date).toBe('5 March 2026');
  });

  it('leaves posts without a raw date untouched', () => {
    const post = { id: '1', date: 'March 5, 2026' };
    expect(localizePostDates(post, 'fr-BE')).toBe(post);
  });

  it('maps UI locales to og:locale', () => {
    expect(ogLocaleFor('en')).toBe('en_GB');
    expect(ogLocaleFor('fr')).toBe('fr_BE');
    expect(ogLocaleFor('nl')).toBe('nl_BE');
    expect(ogLocaleFor('xx')).toBe('en_GB');
  });
});
