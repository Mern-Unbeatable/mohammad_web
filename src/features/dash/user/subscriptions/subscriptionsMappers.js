/** Map subscription / plan API payloads onto billing UI props. */

export function toPlanModel(plan) {
  if (!plan) return null;
  const id = String(plan.id || plan.plan || plan.code || "").toLowerCase();
  const priceNum = Number(plan.price);
  const price =
    plan.priceLabel ||
    plan.displayPrice ||
    (Number.isFinite(priceNum) ? `€${priceNum.toFixed(2)}` : "");

  return {
    id: id || plan.id,
    /** Backend catalogue code (`MEMBER_MONTHLY`, …); null for older payloads. */
    code: plan.code || null,
    available: plan.available !== false,
    label: plan.label || plan.name || id,
    price,
    period: plan.period || plan.interval || "",
    fullPrice:
      plan.fullPrice ||
      (price && plan.period ? `${price} / ${plan.period}` : price),
    subscribeLabel:
      plan.subscribeLabel ||
      (price ? `Subscribe — ${price}` : "Subscribe"),
    features: Array.isArray(plan.features) ? plan.features : [],
    raw: plan,
  };
}

export function toSubscriptionModel(subscription) {
  if (!subscription) return null;
  const status = String(subscription.status || "").toUpperCase();

  return {
    id: subscription.id || null,
    plan: subscription.plan || subscription.planId || null,
    planCode: subscription.planCode || null,
    status,
    amount: subscription.amount ?? null,
    billingCycle: subscription.billingCycle || null,
    startDate: subscription.startDate || null,
    renewalDate: subscription.renewalDate || null,
    nextPayment: subscription.nextPayment || null,
    paymentMethod: subscription.paymentMethod || null,
    trialDaysLeft: subscription.trialDaysLeft ?? 0,
    trialDaysTotal: subscription.trialDaysTotal ?? 365,
    isActive: Boolean(subscription.isActive),
    accessEndsAt: subscription.accessEndsAt || subscription.renewalDate || null,
    cancelAtPeriodEnd: Boolean(subscription.cancelAtPeriodEnd),
    checkoutPending: Boolean(subscription.checkoutPending),
    accessLevel: subscription.accessLevel || (subscription.isActive ? 'premium' : 'none'),
    raw: subscription,
  };
}

export function toPlansList(data) {
  if (Array.isArray(data)) return data.map(toPlanModel).filter(Boolean);
  if (Array.isArray(data?.plans))
    return data.plans.map(toPlanModel).filter(Boolean);
  if (data && typeof data === "object") {
    return Object.values(data).map(toPlanModel).filter(Boolean);
  }
  return [];
}

/**
 * Purchasable-plan catalogue from `GET /subscriptions/plans` (`catalogue` field).
 * Prices and availability come from the backend; an older payload without the
 * field yields an empty list.
 */
export function toCatalogue(data) {
  if (!Array.isArray(data?.catalogue)) return [];
  return data.catalogue
    .filter((plan) => plan?.code)
    .map((plan) => ({
      code: plan.code,
      id: plan.id || null,
      family: plan.family || null,
      tier: plan.tier || null,
      label: plan.label || plan.code,
      interval: plan.interval || null,
      price: Number.isFinite(Number(plan.price)) ? Number(plan.price) : null,
      currency: plan.currency || 'EUR',
      period: plan.period || '',
      vat: plan.vat || null,
      priceInclVat: Number.isFinite(Number(plan.priceInclVat)) && plan.priceInclVat !== null
        ? Number(plan.priceInclVat)
        : null,
      vatRatePercent: Number.isFinite(Number(plan.vatRatePercent)) ? Number(plan.vatRatePercent) : null,
      available: Boolean(plan.available),
    }));
}

const TIERS = ['BASIC', 'STANDARD', 'PREMIUM'];

/**
 * Plan-comparison data from `GET /subscriptions/plans`: Stripe Tax state, the
 * lowest tier each gated feature needs, and monthly limits per tier (empty
 * while an admin has not switched limits on). Older payloads yield empty data.
 */
export function toPlanComparison(data) {
  const featureMatrix = Array.isArray(data?.featureMatrix)
    ? data.featureMatrix
        .filter((row) => row?.key)
        .map((row) => ({
          key: row.key,
          label: row.label || row.key,
          minimumTier: TIERS.includes(row.minimumTier) ? row.minimumTier : 'BASIC',
          // Tiers below `minimumTier` show as a paid add-on instead of unavailable.
          addonBelow: Boolean(row.addonBelow),
        }))
    : [];
  const usage = data?.usageLimits;
  const usageLimits = usage?.enforced && Array.isArray(usage.metrics)
    ? usage.metrics
        .filter((metric) => metric?.key)
        .map((metric) => ({
          key: metric.key,
          label: metric.label || metric.key,
          feature: metric.feature || null,
          period: metric.period === 'year' ? 'year' : 'month',
          limits: Object.fromEntries(
            TIERS.map((tier) => {
              const value = metric.limits?.[tier];
              return [tier, Number.isInteger(value) ? value : null];
            }),
          ),
        }))
    : [];
  return {
    taxCollected: data?.tax?.automatic === true,
    vatRatePercent: Number.isFinite(Number(data?.tax?.ratePercent)) ? Number(data.tax.ratePercent) : null,
    featureMatrix,
    usageLimits,
  };
}

const toFeatureDecision = (feature) => ({
  key: feature.key,
  label: feature.label || feature.key,
  allowed: Boolean(feature.allowed),
  source: feature.allowed ? feature.source || null : null,
  code: feature.allowed ? null : feature.code || 'SUBSCRIPTION_REQUIRED',
});

/** `GET /subscriptions/entitlements` → decisions keyed by feature key. */
export function toEntitlementsModel(data) {
  if (!data || typeof data !== 'object') return null;
  const subscription = data.subscription
    ? {
        productFamily: data.subscription.productFamily || null,
        planCode: data.subscription.planCode || null,
        tier: data.subscription.tier || null,
        status: String(data.subscription.status || '').toUpperCase() || null,
        isActive: Boolean(data.subscription.isActive),
        accessEndsAt: data.subscription.accessEndsAt || null,
      }
    : null;
  const features = Array.isArray(data.features)
    ? Object.fromEntries(
        data.features
          .filter((feature) => feature?.key)
          .map((feature) => [feature.key, toFeatureDecision(feature)]),
      )
    : {};

  return {
    role: data.role || null,
    profileType: data.profileType || null,
    subscription,
    activeGrants: Array.isArray(data.activeGrants) ? data.activeGrants : [],
    supplierPlanEnforcement: Boolean(data.supplierPlanEnforcement),
    features,
    usage: toUsageModel(data.usage),
  };
}

const countOrNull = (value) => (Number.isInteger(value) && value >= 0 ? value : null);

/**
 * Monthly allowances from the entitlements payload. Only metrics the member's
 * plan actually caps are kept; `enforced` is false while limits are switched off.
 */
export function toUsageModel(usage) {
  if (!usage?.enforced || !Array.isArray(usage.metrics)) {
    return { enforced: false, tier: null, resetsAt: null, metrics: [] };
  }
  const metrics = usage.metrics
    .filter((metric) => metric?.key && countOrNull(metric.limit) !== null)
    .map((metric) => {
      const limit = countOrNull(metric.limit);
      const used = countOrNull(metric.used) ?? 0;
      return {
        key: metric.key,
        label: metric.label || metric.key,
        limit,
        used,
        remaining: countOrNull(metric.remaining) ?? Math.max(0, limit - used),
      };
    });
  return { enforced: true, tier: usage.tier || null, resetsAt: usage.resetsAt || null, metrics };
}

/** Outcomes of `POST /subscriptions/change-plan` (`change.status`). */
export const PLAN_CHANGE_STATUS = {
  APPLIED: "applied",
  PAYMENT_REQUIRED: "payment_required",
  RESUMED: "resumed",
};

/**
 * `{ subscription, change: { status, proration, invoiceUrl, invoice } }` from
 * the change-plan response. For applied changes `proration` reports what
 * Stripe did: `invoiced_now` (upgrade), `credited_next_invoice` (downgrade),
 * `interval_change` (monthly ↔ yearly: billed now, billing date reset) or null
 * when no invoice was raised and no credit is promised.
 */
export function toPlanChangeResult(payload) {
  const change = payload?.change || {};
  const invoice = change.invoice;
  return {
    subscription: payload?.subscription || null,
    change: {
      status: change.status || PLAN_CHANGE_STATUS.APPLIED,
      proration: change.proration || null,
      invoiceUrl: change.invoiceUrl || null,
      /** What Stripe billed for an applied change: `{ amountDue, currency, creditBalance }`, else null. */
      invoice:
        typeof invoice?.amountDue === 'number'
          ? {
              amountDue: invoice.amountDue,
              currency: invoice.currency || 'EUR',
              creditBalance: typeof invoice.creditBalance === 'number' ? invoice.creditBalance : null,
            }
          : null,
    },
  };
}

export function unwrapSubscribePayload(payload) {
  if (!payload) return { subscription: null, payment: null };
  if (payload.subscription) {
    return {
      subscription: payload.subscription,
      payment: payload.payment || null,
    };
  }
  return { subscription: payload, payment: null };
}
