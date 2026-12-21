import { renderToStaticMarkup } from "react-dom/server";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { configureStore } from "@reduxjs/toolkit";
import { authReducer } from "@/features/auth";
import { userSubscriptionsReducer } from "@/features/dash/user/subscriptions";
import I18nProvider from "@/i18n/I18nProvider";
import RootLayout from "@/layouts/RootLayout";
import HomeView from "@/modules/public/home/pages/HomeView";
import AboutView from "@/modules/public/about/pages/AboutView";
import PricingView from "@/modules/public/pricing/pages/PricingView";
import ContactView from "@/modules/public/contact/pages/ContactView";
import TermsOfServiceView from "@/modules/public/legal/pages/TermsOfServiceView";
import PrivacyPolicyView from "@/modules/public/legal/pages/PrivacyPolicyView";
import PublicGeneralView from "@/modules/public/general/pages/PublicGeneralView";
import { LOCALES } from "@/i18n/config";
import { SEO_PAGES } from "./catalog";
import { publicHead, renderHeadTags } from "./head";
import { withLocale } from "./paths";

const PAGES = {
  "/": HomeView,
  "/about": AboutView,
  "/pricing": PricingView,
  "/contact": ContactView,
  "/terms": TermsOfServiceView,
  "/privacy": PrivacyPolicyView,
  "/general-posts": PublicGeneralView,
};

const store = () =>
  configureStore({
    reducer: {
      auth: authReducer,
      userSubscriptions: userSubscriptionsReducer,
    },
  });

const renderPage = (locale, barePath, url) => {
  const Page = PAGES[barePath];
  return renderToStaticMarkup(
    <I18nProvider initialLocale={locale}>
      <Provider store={store()}>
        <MemoryRouter initialEntries={[url]}>
          <RootLayout>
            <Page />
          </RootLayout>
        </MemoryRouter>
      </Provider>
    </I18nProvider>,
  );
};

const applyHtml = (template, { locale, path, body, env }) => {
  const head = publicHead({ locale, path, env });
  const tags = renderHeadTags(head);
  let html = template.replace(/<html lang="[^"]*">/, `<html lang="${head.lang}">`);
  html = html.replace(/<title>[\s\S]*?<\/title>/, tags);
  html = html.replace('<div id="root"></div>', `<div id="root">${body}</div>`);
  return html;
};

/** Public URLs to pre-render: unprefixed English aliases plus `/en`, `/fr`, `/nl`. */
export function prerenderTargets() {
  const targets = [];
  for (const page of SEO_PAGES) {
    targets.push({ locale: "en", path: page.path, filePath: page.path });
    for (const locale of LOCALES) {
      targets.push({ locale, path: page.path, filePath: withLocale(locale, page.path) });
    }
  }
  return targets;
}

export function renderPublicHtml(template, target, env = process.env) {
  const url = target.filePath || "/";
  const body = renderPage(target.locale, target.path, url);
  return applyHtml(template, { locale: target.locale, path: target.path, body, env });
}
