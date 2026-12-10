const TIER_ORDER = ['BASIC', 'STANDARD', 'PREMIUM'];
const TIER_LABEL = { BASIC: 'Basic', STANDARD: 'Standard', PREMIUM: 'Premium' };
const VAT_LABEL = { EXCLUSIVE: 'excl. VAT', INCLUSIVE: 'incl. VAT', UNCONFIRMED: 'VAT basis not confirmed' };

/** How a plan stands: sold, not yet wired to a Stripe price, or withdrawn by an admin. */
export const PLAN_STATE = { ON_SALE: 'on_sale', NOT_CONFIGURED: 'not_configured', WITHDRAWN: 'withdrawn' };

const planState = (plan) => {
  if (!plan.stripePriceConfigured) return PLAN_STATE.NOT_CONFIGURED;
  return plan.enabled ? PLAN_STATE.ON_SALE : PLAN_STATE.WITHDRAWN;
};

const STATE_LABEL = {
  [PLAN_STATE.ON_SALE]: 'On sale',
  [PLAN_STATE.WITHDRAWN]: 'Withdrawn by admin',
};

/**
 * Rows for the admin plan summary from `GET /admin/subscriptions/plans`:
 * member plans first, by tier then billing interval.
 */
export const toMembershipPlanRows = (plans) =>
  (Array.isArray(plans) ? plans : [])
    .filter((plan) => plan?.code && plan.family === 'MEMBER')
    .map((plan) => {
      const yearly = plan.interval === 'YEARLY';
      const state = planState(plan);
      return {
        code: plan.code,
        tier: plan.tier,
        interval: yearly ? 'YEARLY' : 'MONTHLY',
        name: `${TIER_LABEL[plan.tier] || plan.tier} · ${yearly ? 'Yearly' : 'Monthly'}`,
        amount: Number.isFinite(Number(plan.price)) ? `€${Number(plan.price).toFixed(2)}` : '—',
        unit: yearly ? 'year' : 'month',
        price: Number.isFinite(Number(plan.price))
          ? `€${Number(plan.price).toFixed(2)} / ${yearly ? 'year' : 'month'}`
          : '—',
        vat: VAT_LABEL[plan.vat] || '',
        state,
        envKey: plan.priceEnvKey || '',
        status:
          state === PLAN_STATE.NOT_CONFIGURED
            ? `Not on sale · set ${plan.priceEnvKey}`
            : STATE_LABEL[state],
        purchasable: Boolean(plan.purchasable),
        subscribers: Number.isInteger(plan.billedSubscribers) ? plan.billedSubscribers : 0,
        order: TIER_ORDER.indexOf(plan.tier) * 2 + (yearly ? 1 : 0),
      };
    })
    .sort((a, b) => a.order - b.order);

/** Rows grouped per tier, in tier order: `{ tier, label, monthly, yearly, subscribers }`. */
export const groupPlanRowsByTier = (rows) =>
  TIER_ORDER.map((tier) => {
    const own = (Array.isArray(rows) ? rows : []).filter((row) => row.tier === tier);
    return {
      tier,
      label: TIER_LABEL[tier],
      monthly: own.find((row) => row.interval === 'MONTHLY') || null,
      yearly: own.find((row) => row.interval === 'YEARLY') || null,
      subscribers: own.reduce((sum, row) => sum + row.subscribers, 0),
    };
  }).filter((group) => group.monthly || group.yearly);

/** Headline numbers above the tier cards. */
export const summarizePlans = (rows) => {
  const list = Array.isArray(rows) ? rows : [];
  return {
    total: list.length,
    onSale: list.filter((row) => row.state === PLAN_STATE.ON_SALE).length,
    needsSetup: list.filter((row) => row.state === PLAN_STATE.NOT_CONFIGURED).length,
    subscribers: list.reduce((sum, row) => sum + row.subscribers, 0),
  };
};
