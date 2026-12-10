import { toCatalogue, toPlanModel, toPlansList } from '@/features/dash/user/subscriptions';
import { BILLING_PARAM, CYCLE, DEFAULT_CYCLE, PLAN_API, PLAN_PARAM } from '../constant/constants';

export const cycleKey = (planId) => String(planId).toLowerCase();

/**
 * Whether the backend currently sells a plan. When the payload has a
 * `catalogue`, a plan must be listed there as available (it also requires a
 * configured Stripe price); otherwise the plan's own `available` flag decides.
 */
const isOffered = (plan, catalogue) => {
  if (!plan.available) return false;
  if (!catalogue || !plan.code) return true;
  return catalogue.some((entry) => entry.code === plan.code && entry.available);
};

/** Offered plans keyed by lower-case id (`monthly`, `yearly`), or null when none loaded. */
export const toPlanOptions = (plans) => {
  const catalogue = Array.isArray(plans?.catalogue) ? toCatalogue(plans) : null;
  const list = toPlansList(plans).filter((plan) => isOffered(plan, catalogue));
  return list.length ? Object.fromEntries(list.map((plan) => [cycleKey(plan.id), plan])) : null;
};

export const TIER = { BASIC: 'BASIC', STANDARD: 'STANDARD', PREMIUM: 'PREMIUM' };
export const TIER_ORDER = [TIER.BASIC, TIER.STANDARD, TIER.PREMIUM];
export const TIER_LABEL = { BASIC: 'Basic', STANDARD: 'Standard', PREMIUM: 'Premium' };
const INTERVAL_LABEL = { month: 'Monthly', year: 'Yearly' };

const formatPrice = (value) => `€${Number(value).toFixed(2)}`;

/** Catalogue entries of the member product (the only family sold on this page). */
const memberCatalogue = (plans) =>
  toCatalogue(plans).filter((entry) => !entry.family || entry.family === 'MEMBER');

/** Tiers the backend lists for members; fewer than two means there is nothing to choose between. */
const listedTiers = (catalogue) =>
  TIER_ORDER.filter((tier) => catalogue.some((entry) => (entry.tier || TIER.BASIC) === tier));

/**
 * Offered plans keyed by id, including Standard and Premium when the backend
 * lists and sells them. With a single listed tier this equals `toPlanOptions`
 * and nothing about the plans changes. With several, every label names its
 * tier and interval (`Standard Yearly`) and every plan carries `tier`,
 * `tierLabel` and `intervalLabel`. Prices, codes and availability always come
 * from the backend.
 */
export const toMemberPlanOptions = (plans) => {
  const base = toPlanOptions(plans);
  const catalogue = memberCatalogue(plans);
  if (listedTiers(catalogue).length < 2) return base;

  const byCode = new Map(catalogue.map((entry) => [entry.code, entry]));
  const merged = { ...(base || {}) };
  for (const entry of catalogue) {
    if (!entry.available || Object.values(merged).some((plan) => plan.code === entry.code)) continue;
    const model = toPlanModel({
      id: entry.id || entry.code,
      code: entry.code,
      label: entry.label,
      price: entry.price,
      period: entry.period,
      available: true,
    });
    merged[cycleKey(model.id)] = {
      ...model,
      subscribeLabel: `Subscribe — ${model.price} / ${model.period}`,
      fullPrice: `${model.price} / ${model.period}`,
    };
  }

  const entries = Object.entries(merged).map(([key, plan]) => {
    const tier = byCode.get(plan.code)?.tier || TIER.BASIC;
    const tierLabel = TIER_LABEL[tier] || tier;
    const intervalLabel = INTERVAL_LABEL[plan.period] || plan.label;
    return [
      key,
      {
        ...plan,
        tier,
        tierLabel,
        intervalLabel,
        label: `${tierLabel} ${intervalLabel}`,
      },
    ];
  });
  // Cheapest first inside a tier, tiers in their natural order.
  entries.sort(
    ([, a], [, b]) =>
      TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier) ||
      (a.period === 'month' ? 0 : 1) - (b.period === 'month' ? 0 : 1),
  );
  return entries.length ? Object.fromEntries(entries) : null;
};

/**
 * Tier tabs for the plan selector, or null when the backend lists fewer than
 * two tiers. A tab is `available` only when one of its plans is offered; the
 * rest are shown disabled (e.g. no Stripe price configured yet).
 */
export const toTierTabs = (plans, planOptions) => {
  const catalogue = memberCatalogue(plans);
  const tiers = listedTiers(catalogue);
  if (tiers.length < 2) return null;

  return tiers.map((tier) => {
    const listed = catalogue
      .filter((entry) => (entry.tier || TIER.BASIC) === tier && entry.price != null)
      .sort((a, b) => a.price - b.price);
    const entry = listed.find((item) => item.period === 'month') || listed[0];
    const keys = Object.entries(planOptions || {})
      .filter(([, plan]) => plan.tier === tier)
      .map(([key]) => key);
    return {
      tier,
      label: TIER_LABEL[tier] || tier,
      price: entry ? formatPrice(entry.price) : null,
      period: entry?.period || '',
      available: keys.length > 0,
      defaultKey: keys[0] || null,
    };
  });
};

/**
 * VAT line for a catalogue entry, or null. Shown only when Stripe Tax adds VAT
 * at checkout to a price that excludes it; otherwise the listed price is what
 * Checkout charges and a VAT-inclusive figure would be wrong.
 */
export const vatNote = (entry, comparison) => {
  if (!comparison?.taxCollected || entry?.vat !== 'EXCLUSIVE' || entry.priceInclVat == null) return null;
  const rate = entry.vatRatePercent ?? comparison.vatRatePercent;
  return `Excl. VAT · ${formatPrice(entry.priceInclVat)} incl. ${rate}% VAT`;
};

/** Catalogue entry for a plan option, by its backend code. */
export const catalogueEntryFor = (plans, code) =>
  (code && toCatalogue(plans).find((entry) => entry.code === code)) || null;

/**
 * One card per member tier the backend lists, cheapest first, priced monthly
 * with the tier's yearly price alongside when it is on sale.
 */
export const toPricingTiers = (plans, comparison) => {
  const catalogue = memberCatalogue(plans);
  const tierEntry = (tier, period) =>
    catalogue.find((item) => (item.tier || TIER.BASIC) === tier && item.period === period && item.price != null);
  return TIER_ORDER.flatMap((tier) => {
    const entry = tierEntry(tier, 'month');
    if (!entry) return [];
    const yearly = tierEntry(tier, 'year');
    return [{
      tier,
      label: TIER_LABEL[tier],
      code: entry.code,
      price: formatPrice(entry.price),
      period: entry.period,
      yearlyPrice: yearly?.available ? formatPrice(yearly.price) : null,
      vatNote: vatNote(entry, comparison),
      available: entry.available,
    }];
  });
};

/**
 * Feature comparison rows: whether each listed tier includes each gated
 * feature (from the backend's minimum tier), plus monthly limits when an admin
 * has switched them on. A limit cell is a number, `null` (unlimited) or
 * `false` when the tier does not include the feature at all.
 */
export const toComparisonRows = (comparison, tiers) => {
  const rank = (tier) => TIER_ORDER.indexOf(tier);
  const matrix = comparison?.featureMatrix || [];
  const includes = (featureKey, tier) => {
    const row = matrix.find((item) => item.key === featureKey);
    return !row || rank(tier) >= rank(row.minimumTier);
  };
  const features = matrix.map((row) => ({
    key: row.key,
    label: row.label,
    kind: 'feature',
    addonBelow: Boolean(row.addonBelow),
    cells: Object.fromEntries(
      tiers.map((tier) => {
        if (includes(row.key, tier)) return [tier, true];
        if (row.addonBelow) return [tier, 'addon'];
        return [tier, false];
      }),
    ),
  }));
  const limits = (comparison?.usageLimits || []).map((metric) => ({
    key: metric.key,
    label: metric.label,
    kind: 'limit',
    period: metric.period === 'year' ? 'year' : 'month',
    cells: Object.fromEntries(
      tiers.map((tier) => {
        if (!includes(metric.feature, tier)) return [tier, false];
        const value = metric.limits[tier];
        // `0` means this tier does not get the allowance.
        if (value === 0) return [tier, false];
        return [tier, value ?? null];
      }),
    ),
  }));
  return [...features, ...limits];
};

/** How the plan panel presents one feature or allowance. */
export const PANEL_STATE = {
  INCLUDED: 'included',
  LIMITED: 'limited',
  UNLIMITED: 'unlimited',
  UNAVAILABLE: 'unavailable',
  ADDON: 'addon',
  UNDEFINED: 'undefined',
};

/** Feature areas, in display order; a feature joins the area of its key prefix (`feed.read` → feed). */
const FEATURE_AREAS = [
  { id: 'feed', label: 'Feed', prefixes: ['feed'] },
  { id: 'marketplace', label: 'Marketplace', prefixes: ['marketplace'] },
  { id: 'recruitment', label: 'Recruitment', prefixes: ['recruitment'] },
  { id: 'surplus', label: 'Surplus', prefixes: ['surplus'] },
  { id: 'general', label: 'General', prefixes: ['general'] },
  {
    id: 'tools',
    label: 'Network & tools',
    prefixes: ['search', 'messaging', 'contacts', 'company', 'profile', 'events', 'analytics', 'featured', 'sponsored'],
  },
];

const limitItem = (row, tier) => {
  const value = row.cells[tier];
  const period = row.period === 'year' ? 'year' : 'month';
  if (value === false) return { key: row.key, label: row.label, state: PANEL_STATE.UNAVAILABLE, detail: 'Not included' };
  if (value === null) return { key: row.key, label: row.label, state: PANEL_STATE.UNLIMITED, detail: 'Unlimited' };
  return { key: row.key, label: row.label, state: PANEL_STATE.LIMITED, detail: `Up to ${value} / ${period}` };
};

const featureItem = (row, tier) => {
  const value = row.cells[tier];
  if (value === true) return { key: row.key, label: row.label, state: PANEL_STATE.INCLUDED };
  if (value === 'addon') return { key: row.key, label: row.label, state: PANEL_STATE.ADDON, detail: 'Paid add-on' };
  return { key: row.key, label: row.label, state: PANEL_STATE.UNAVAILABLE, detail: 'Not included' };
};

/**
 * What the selected tier includes, from the backend's feature matrix and
 * monthly limits (the same data as the pricing comparison); null when the
 * backend publishes no matrix. Depends on the tier only, so switching
 * monthly/yearly never changes it.
 * - Features are included or unavailable by the feature's minimum tier.
 * - Monthly allowances appear only while an admin enforces limits, as a number,
 *   unlimited (no cap for that tier) or unavailable. Otherwise they are
 *   reported as not defined yet; nothing is guessed.
 * - `offers` lists real offers for the plan; none are published today.
 */
export const toTierPanel = (comparison, tier) => {
  if (!tier || !comparison?.featureMatrix?.length) return null;
  const rows = toComparisonRows(comparison, [tier]);
  const features = rows
    .filter((row) => row.kind === 'feature')
    .map((row) => featureItem(row, tier));
  const areaOf = (item) => item.key.split('.')[0];
  const known = FEATURE_AREAS.flatMap((area) => area.prefixes);
  const areas = [...FEATURE_AREAS, { id: 'other', label: 'Other', prefixes: [] }]
    .map((area) => ({
      id: area.id,
      label: area.label,
      items: features.filter((item) =>
        area.id === 'other' ? !known.includes(areaOf(item)) : area.prefixes.includes(areaOf(item)),
      ),
    }))
    .filter((area) => area.items.length);

  const limits = rows.filter((row) => row.kind === 'limit').map((row) => limitItem(row, tier));
  return {
    tier,
    areas,
    allowances: { defined: limits.length > 0, items: limits },
    offers: [],
  };
};

/** Shared feature list, falling back to the selected plan's own list. */
export const planFeatures = (plans, plan) =>
  (Array.isArray(plans?.features) && plans.features) || plan?.features || [];

/** A tier's monthly allowances as feature lines; empty while limits are switched off. */
export const tierLimitLines = (comparison, tier) =>
  tier
    ? (comparison?.usageLimits || []).map((metric) => {
        const limit = metric.limits?.[tier];
        return `${metric.label}: ${limit == null ? 'unlimited' : `up to ${limit}`}`;
      })
    : [];

/**
 * Why the usage meter shows another tier's limits than the member's plan, or
 * null. Only grandfathering does this: Basic subscribers from before limits
 * started keep Standard limits.
 */
export const grandfatheredLimitsNote = (usageTier, planTier) =>
  usageTier && planTier && usageTier !== planTier
    ? `As a member from before monthly limits started, your ${TIER_LABEL[planTier] || planTier} plan keeps ${TIER_LABEL[usageTier] || usageTier} limits.`
    : null;

export const toApiPlan = (cycle) => PLAN_API[cycle] || String(cycle).toUpperCase();

/** `POST /subscriptions/subscribe` body: the plan's catalogue code, else the legacy interval. */
export const toSubscribeSelection = (plan, cycle) =>
  plan?.code ? { planCode: plan.code } : { plan: toApiPlan(cycle) };

/** Cycle of the member's current plan, if it is one we offer as a toggle. */
export const subscriptionCycle = (plan) => {
  if (!plan) return null;
  const key = cycleKey(plan);
  return key === CYCLE.MONTHLY || key === CYCLE.YEARLY ? key : null;
};

/**
 * Cycle to show: the user's choice, else the current plan's cycle, else monthly;
 * replaced by the first offered plan when the server doesn't offer it.
 */
export const resolveCycle = ({ chosen, subscriptionPlan, planOptions, currentKey = null }) => {
  const current = currentKey && planOptions?.[currentKey] ? currentKey : null;
  const preferred = chosen ?? current ?? subscriptionCycle(subscriptionPlan) ?? DEFAULT_CYCLE;
  if (!planOptions || planOptions[preferred]) return preferred;
  return Object.keys(planOptions)[0] ?? preferred;
};

const BILLING_PERIOD = { monthly: 'month', yearly: 'year' };
const PERIOD_BILLING = { month: 'monthly', year: 'yearly' };
const optionTier = (option) => option.tier || TIER.BASIC;

/**
 * Plan key that `?plan=standard&billing=yearly` selects, or null when the
 * params name nothing on sale. Without `plan` the tier of `baseKey` (the
 * member's own plan) is kept; without `billing` the tier opens on `baseKey`
 * when it belongs to it, else on its first plan. Unknown values are ignored.
 */
export const planKeyFromParams = (planOptions, { plan, billing } = {}, baseKey = null) => {
  if (!planOptions) return null;
  const requested = plan ? String(plan).toUpperCase() : null;
  const tier = TIER_ORDER.includes(requested) ? requested : null;
  const period = billing ? BILLING_PERIOD[String(billing).toLowerCase()] ?? null : null;
  if (!tier && !period) return null;

  const base = baseKey ? planOptions[baseKey] : null;
  const targetTier = tier ?? (base ? optionTier(base) : TIER.BASIC);
  const keys = Object.keys(planOptions).filter((key) => optionTier(planOptions[key]) === targetTier);
  if (!keys.length) return null;
  if (period) return keys.find((key) => planOptions[key].period === period) ?? (tier ? keys[0] : null);
  return keys.includes(baseKey) ? baseKey : keys[0];
};

/**
 * Plan to show on switching to `tier`: the one billed like the plan on screen
 * when the tier sells it, else the member's own plan in that tier, else the
 * tier's first plan.
 */
export const planKeyForTier = (planOptions, tier, shownPeriod = null, currentKey = null) => {
  const keys = Object.keys(planOptions || {}).filter((key) => optionTier(planOptions[key]) === tier);
  return (
    keys.find((key) => planOptions[key].period === shownPeriod) ??
    (keys.includes(currentKey) ? currentKey : keys[0]) ??
    null
  );
};

/** Reads the plan selection params from a `URLSearchParams`. */
export const readPlanParams = (searchParams) => ({
  plan: searchParams.get(PLAN_PARAM),
  billing: searchParams.get(BILLING_PARAM),
});

/**
 * `searchParams` with the plan selection set to `option`, other params kept.
 * `plan` is only written when the page shows tiers.
 */
export const withPlanParams = (searchParams, option, { tier = true } = {}) => {
  const next = new URLSearchParams(searchParams);
  next.delete(PLAN_PARAM);
  next.delete(BILLING_PARAM);
  if (tier && option?.tier) next.set(PLAN_PARAM, option.tier.toLowerCase());
  const billing = PERIOD_BILLING[option?.period];
  if (billing) next.set(BILLING_PARAM, billing);
  return next;
};

/**
 * `searchParams` rewritten to the form the page uses: `plan` and `billing` when
 * `tier` is true (classic layout), `billing` only otherwise (card layout). Null
 * when the URL names no plan or interval, or is already in that form.
 */
export const canonicalPlanParams = (searchParams, option, { tier = true } = {}) => {
  const { plan, billing } = readPlanParams(searchParams);
  if (!plan && !billing) return null;
  const next = withPlanParams(searchParams, option, { tier });
  return next.toString() === searchParams.toString() ? null : next;
};

/** Link to the subscription page with a tier (and optionally an interval) selected. */
export const subscriptionPlanLink = (path, tier, period = null) => {
  const params = withPlanParams(new URLSearchParams(), tier ? { tier, period } : { period });
  const query = params.toString();
  return query ? `${path}?${query}` : path;
};
