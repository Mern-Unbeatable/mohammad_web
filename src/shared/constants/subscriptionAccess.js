import { FEATURES } from '@/features/dash/user/subscriptions/entitlementCatalog';

/**
 * Which backend feature (entitlement key) each member route depends on. The
 * backend decides access per feature (`GET /subscriptions/entitlements`, and
 * 403 on the API); this map only lets the route gate show the right
 * subscription screen instead of a page full of rejected requests.
 */

/** Where the "View Pricing Plans" action sends the user. */
export const PRICING_PATH = '/subscription';

const edit = (section) => new RegExp(`^/${section}/[^/]+/edit/?$`);
const exact = (path) => new RegExp(`^${path}/?$`);
const section = (name) => new RegExp(`^/${name}(/|$)`);

/** Ordered: the first matching rule wins, so specific paths come before their section. */
export const ROUTE_FEATURE_RULES = Object.freeze([
  { pattern: section('feed'), feature: FEATURES.FEED_READ },
  { pattern: section('search'), feature: FEATURES.SEARCH_GLOBAL },
  { pattern: section('contacts'), feature: FEATURES.CONTACTS_MANAGE },
  { pattern: section('chat'), feature: FEATURES.MESSAGING_USE },
  { pattern: section('messages'), feature: FEATURES.MESSAGING_USE },

  { pattern: exact('/marketplace/create'), feature: FEATURES.MARKETPLACE_SELL },
  { pattern: edit('marketplace'), feature: FEATURES.MARKETPLACE_SELL },
  { pattern: section('marketplace'), feature: FEATURES.MARKETPLACE_BROWSE },

  { pattern: exact('/recruitment/create'), feature: FEATURES.RECRUITMENT_POST },
  { pattern: edit('recruitment'), feature: FEATURES.RECRUITMENT_POST },
  { pattern: exact('/recruitment/my-jobs'), feature: FEATURES.RECRUITMENT_POST },
  { pattern: section('recruitment'), feature: FEATURES.RECRUITMENT_BROWSE },

  // General posts are publicly readable; only managing your own posts is gated.
  { pattern: exact('/general/my-posts'), feature: FEATURES.GENERAL_PUBLISH },

  // Surplus publish surfaces first; browse / detail need an active membership too.
  { pattern: exact('/surplus/create'), feature: FEATURES.SURPLUS_PUBLISH },
  { pattern: exact('/surplus/my-listings'), feature: FEATURES.SURPLUS_PUBLISH },
  { pattern: edit('surplus'), feature: FEATURES.SURPLUS_PUBLISH },
  { pattern: section('surplus'), feature: FEATURES.SURPLUS_CONTACT },
]);

/** `pathname` relative to a panel prefix (`/supplier/chat` → `/chat`); unchanged when it does not match. */
export const stripPathPrefix = (pathname = '', prefix = '') => {
  if (!prefix || !(pathname === prefix || pathname.startsWith(`${prefix}/`))) return pathname;
  return pathname.slice(prefix.length) || '/';
};

/** Feature key the route depends on, or null for routes without a subscription gate. */
export const routeFeature = (pathname = '') =>
  ROUTE_FEATURE_RULES.find((rule) => rule.pattern.test(pathname))?.feature ?? null;

/** True when `pathname` belongs to a subscription-gated feature. */
export const isPremiumPath = (pathname = '') => routeFeature(pathname) !== null;
