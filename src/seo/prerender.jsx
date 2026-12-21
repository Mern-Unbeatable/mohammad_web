import { renderToStaticMarkup } from "react-dom/server";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { configureStore } from "@reduxjs/toolkit";
import { authReducer } from "@/features/auth";
import { userSubscriptionsReducer } from "@/features/dash/user/subscriptions";
import I18nProvider from "@/i18n/I18nProvider";
import { useT } from "@/i18n";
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
import { postDescription, postPath } from "./posts";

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

const applyHtml = (template, { locale, path, body, env, title, description, image, type }) => {
  const head = publicHead({ locale, path, title, description, image, type, env });
  const tags = renderHeadTags(head);
  let html = template.replace(/<html lang="[^"]*">/, `<html lang="${head.lang}">`);
  html = html.replace(/<title>[\s\S]*?<\/title>/, tags);
  html = html.replace('<div id="root"></div>', `<div id="root">${body}</div>`);
  return html;
};

const PostArticle = ({ locale, post }) => {
  const t = useT();
  const paragraphs = (Array.isArray(post.body) ? post.body : [])
    .map((part) => String(part || "").trim())
    .filter(Boolean);
  return (
    <article>
      <h1>{post.title}</h1>
      {post.summary ? <p>{post.summary}</p> : null}
      {paragraphs.map((part, index) => (
        <p key={`${index}-${part.slice(0, 24)}`}>{part}</p>
      ))}
      <p>
        <a href={withLocale(locale, "/general-posts")}>{t("general.detail.back")}</a>
      </p>
    </article>
  );
};

const renderPostPage = (locale, url, post) =>
  renderToStaticMarkup(
    <I18nProvider initialLocale={locale}>
      <Provider store={store()}>
        <MemoryRouter initialEntries={[url]}>
          <RootLayout>
            <PostArticle locale={locale} post={post} />
          </RootLayout>
        </MemoryRouter>
      </Provider>
    </I18nProvider>,
  );

const PostIndex = ({ locale, posts }) => {
  const t = useT();
  return (
    <nav aria-label={t("general.meta.title")}>
      <ul>
        {posts.map((post) => (
          <li key={post.id}>
            <a href={withLocale(locale, postPath(post.id))}>{post.title || post.id}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
};

const postIndex = (locale, posts) =>
  renderToStaticMarkup(
    <I18nProvider initialLocale={locale}>
      <PostIndex locale={locale} posts={posts} />
    </I18nProvider>,
  );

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

export function postPrerenderTargets(posts = []) {
  const targets = [];
  for (const post of posts) {
    if (!post?.id) continue;
    const path = postPath(post.id);
    targets.push({ locale: "en", path, filePath: path, post });
    for (const locale of LOCALES) {
      targets.push({ locale, path, filePath: withLocale(locale, path), post });
    }
  }
  return targets;
}

export function renderPublicHtml(template, target, env = process.env, posts = []) {
  const url = target.filePath || "/";
  if (target.post) {
    const body = renderPostPage(target.locale, url, target.post);
    return applyHtml(template, {
      locale: target.locale,
      path: target.path,
      body,
      env,
      title: target.post.title,
      description: postDescription(target.post, target.locale),
      image: target.post.imageUrl || target.post.image,
      type: "article",
    });
  }

  let body = renderPage(target.locale, target.path, url);
  if (target.path === "/general-posts" && posts.length) {
    body += postIndex(target.locale, posts);
  }
  return applyHtml(template, { locale: target.locale, path: target.path, body, env });
}
