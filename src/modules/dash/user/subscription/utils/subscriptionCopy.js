
/** Marketing comparison row keys → `pricing.comparison.rows.*`. */
export const FEATURE_ROW_KEYS = {
  'feed.professional': 'professionalFeed',
  'feed.participate': 'postsComments',
  'messaging.connections': 'connectionsMessaging',
  'surplus.use': 'surplus',
  'recruitment.browse': 'jobsBrowse',
  'events.training': 'eventsTraining',
  'marketplace.browse': 'marketplaceBrowse',
  'company.page': 'companyPage',
  'profile.verified': 'verifiedBadge',
  'recruitment.jobs': 'activeJobPosts',
  'marketplace.listings': 'activeListings',
  'sponsored.posts': 'sponsoredPosts',
  'featured.placement': 'featuredPlacement',
  'analytics.use': 'analytics',
  'sponsored.blog': 'sponsoredBlog',
};

const DEMO_FEATURES = {
  'Professional feed, messaging and marketplace access': 0,
  'Cancel or change plans anytime': 1,
};

/** Use `t` when given; otherwise keep the English source string. */
export const say = (t, key, fallback, vars) => (typeof t === 'function' ? t(key, vars) : fallback);

/** Translate a plan or interval label the page already shows in English. */
export const planDisplayLabel = (t, label) => {
  if (!label) return label;
  if (label === 'Monthly') return t('pricing.intervals.month');
  if (label === 'Yearly') return t('pricing.intervals.year');
  const tiered = String(label).match(/^(Basic|Standard|Premium) (Monthly|Yearly)$/);
  if (tiered) {
    const interval = tiered[2] === 'Yearly' ? t('pricing.intervals.year') : t('pricing.intervals.month');
    return `${tiered[1]} ${interval}`;
  }
  return label;
};

/** Known marketing feature names; live or unknown labels stay as returned. */
export const featureDisplayLabel = (t, key, label) => {
  const row = FEATURE_ROW_KEYS[key];
  if (row) return t(`pricing.comparison.rows.${row}`);
  const demo = DEMO_FEATURES[label];
  if (demo != null) {
    const translated = t('dash.subscriptionPage.demoFeatures');
    return Array.isArray(translated) ? translated[demo] ?? label : label;
  }
  return label;
};

/** Mapper prices such as `€19.99 / month`; unknown text stays unchanged. */
export const priceDisplayLabel = (t, label) => {
  if (!label) return label;
  const priced = String(label).match(/^(.+?) \/ (month|year)$/);
  if (!priced) return label;
  return `${priced[1]} / ${t(`pricing.periods.${priced[2]}`)}`;
};

/** Mapper subscribe labels such as `Subscribe — €19.99` or `Subscribe — €19.99 / month`. */
export const subscribeDisplayLabel = (t, label) => {
  if (!label || label === 'Subscribe') return t('dash.subscriptionPage.subscribe');
  const priced = String(label).match(/^Subscribe — (.+)$/);
  if (priced) return t('dash.subscriptionPage.subscribePrice', { price: priceDisplayLabel(t, priced[1]) });
  return label;
};
