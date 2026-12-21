import { useEffect } from 'react';
import { useLocale } from '@/i18n';
import { publicHead } from '@/seo/head';
import { localeFromPath } from '@/seo/paths';

const upsertMeta = (attr, key, content) => {
  if (!content) return;
  let element = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attr, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
};

const upsertLink = (selector, attrs) => {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement('link');
    document.head.appendChild(element);
  }
  Object.entries(attrs).forEach(([key, value]) => element.setAttribute(key, value));
};

const syncAlternates = (alternates, xDefault) => {
  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((node) => node.remove());
  [...alternates, { hreflang: 'x-default', href: xDefault }].forEach((item) => {
    const link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', item.hreflang);
    link.setAttribute('href', item.href);
    document.head.appendChild(link);
  });
};

/**
 * Document head updates for public SEO pages (no extra dependency).
 * Language URLs own the canonical; unprefixed pages keep working and point at
 * the matching language URL.
 */
const DocumentMeta = ({
  title,
  description,
  canonicalPath,
  image,
  type = 'website',
  noindex = false,
}) => {
  const { locale: storedLocale } = useLocale();

  useEffect(() => {
    const pathname = window.location.pathname;
    const locale = localeFromPath(pathname) || storedLocale;
    const previousTitle = document.title;
    const head = publicHead({
      locale,
      path: canonicalPath || pathname,
      title,
      description,
      image,
      type,
      noindex,
    });

    document.documentElement.lang = head.lang;
    document.title = head.title;
    upsertMeta('name', 'description', head.description);
    upsertMeta('name', 'robots', head.robots);
    upsertMeta('property', 'og:title', head.title);
    upsertMeta('property', 'og:description', head.description);
    upsertMeta('property', 'og:type', head.type);
    upsertMeta('property', 'og:url', head.canonical);
    upsertMeta('property', 'og:locale', head.ogLocale);
    upsertMeta('property', 'og:image', head.image);
    upsertMeta('property', 'og:site_name', 'Lab Unity');
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', head.title);
    upsertMeta('name', 'twitter:description', head.description);
    upsertMeta('name', 'twitter:image', head.image);
    if (head.verification) upsertMeta('name', 'google-site-verification', head.verification);
    upsertLink('link[rel="canonical"]', { rel: 'canonical', href: head.canonical });
    syncAlternates(head.alternates, head.xDefault);

    return () => {
      document.title = previousTitle || 'Lab Unity';
    };
  }, [title, description, canonicalPath, image, type, noindex, storedLocale]);

  return null;
};

export default DocumentMeta;
