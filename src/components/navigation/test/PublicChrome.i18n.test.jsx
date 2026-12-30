import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { configureStore } from "@reduxjs/toolkit";
import { authReducer } from "@/features/auth";
import I18nProvider from "@/i18n/I18nProvider";
import NotFoundLayout from "@/layouts/NotFoundLayout";
import PublicNavbar from "../components/public-navbar/PublicNavbar";
import PublicFooter from "../footer/PublicFooter";

const render = (locale, ui, auth = {}) => {
  const store = configureStore({
    reducer: { auth: authReducer },
    preloadedState: {
      auth: { ...authReducer(undefined, { type: "@@init" }), ...auth },
    },
  });
  return renderToStaticMarkup(
    <I18nProvider initialLocale={locale}>
      <Provider store={store}>
        <MemoryRouter>{ui}</MemoryRouter>
      </Provider>
    </I18nProvider>,
  );
};

describe("public navbar i18n", () => {
  it("translates links and guest actions in French", () => {
    const html = render("fr", <PublicNavbar />);
    expect(html).toContain(">Plateforme<");
    expect(html).toContain(">Communauté<");
    expect(html).toContain(">Général<");
    expect(html.match(/>Se connecter</g)).toHaveLength(2);
    expect(html).toContain('aria-label="Ouvrir le menu"');
    expect(html).toContain('href="/#community"');
    expect(html).not.toContain(">Log in<");
  });

  it("translates signed-in actions in Dutch", () => {
    const html = render("nl", <PublicNavbar />, {
      isAuthenticated: true,
      user: { id: "s1", role: "SUPPLIER" },
    });
    expect(html).toContain("Afmelden");
    expect(html).toContain("Naar het dashboard");
    expect(html).not.toContain("Logout");
  });
});

describe("public footer i18n", () => {
  it("translates columns, links and copyright in French", () => {
    const html = render("fr", <PublicFooter />);
    expect(html).toContain("LabUnity est un service de Global Medical Transport SRL");
    expect(html).toContain(">Entreprise<");
    expect(html).toContain(">À propos<");
    expect(html).toContain('title="Conditions générales d&#x27;utilisation et de vente"');
    expect(html).toContain("Tous droits réservés.");
    expect(html).toContain('href="/about"');
    expect(html).not.toContain("All rights reserved.");
    expect(html).toContain("Chaussée de Bruxelles 176, 6040 Charleroi, Belgique");
    expect(html).toContain("Numéro d&#x27;entreprise / TVA : BE 1021.030.215");
    expect(html).toContain("mailto:info@labunity.be");
    expect(html).not.toContain("Publications populaires");
    expect(html).not.toContain("Jumet");
  });

  it("translates the Dutch footer", () => {
    const html = render("nl", <PublicFooter />);
    expect(html).toContain("LabUnity is een dienst van Global Medical Transport SRL");
    expect(html).toContain(">Bedrijf<");
    expect(html).toContain(">Over ons<");
    expect(html).toContain(">Privacybeleid<");
    expect(html).toContain("Alle rechten voorbehouden.");
    expect(html).toContain('aria-label="Lab Unity startpagina"');
    expect(html).not.toContain("Populaire berichten");
  });
});

describe("public 404 i18n", () => {
  it("translates the session check and the not-found page", () => {
    expect(render("fr", <NotFoundLayout />)).toContain("Vérification de la session…");
    const html = render("nl", <NotFoundLayout />, { sessionReady: true });
    expect(html).toContain("Pagina niet gevonden");
    expect(html).toContain("Terug naar de startpagina");
    expect(html).not.toContain("Page not found");
  });
});
