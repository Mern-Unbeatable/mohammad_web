const TIER_ORDER = ['BASIC', 'STANDARD', 'PREMIUM'];
const TIER_LABEL = { BASIC: 'Basic', STANDARD: 'Standard', PREMIUM: 'Premium' };
const VAT_LABEL = { EXCLUSIVE: 'excl. VAT', INCLUSIVE: 'incl. VAT', UNCONFIRMED: 'VAT basis not confirmed' };

/**
 * Rows for the admin plan summary from `GET /admin/subscriptions/plans`:
 * member plans first, by tier then billing interval.
 */
export const toMembershipPlanRows = (plans) =>
  (Array.isArray(plans) ? plans : [])
    .filter((plan) => plan?.code && plan.family === 'MEMBER')
    .map((plan) => ({
      code: plan.code,
      name: `${TIER_LABEL[plan.tier] || plan.tier} · ${plan.interval === 'YEARLY' ? 'Yearly' : 'Monthly'}`,
      price: Number.isFinite(Number(plan.price))
        ? `€${Number(plan.price).toFixed(2)} / ${plan.interval === 'YEARLY' ? 'year' : 'month'}`
        : '—',
      vat: VAT_LABEL[plan.vat] || '',
      status: !plan.stripePriceConfigured
        ? `Not on sale · set ${plan.priceEnvKey}`
        : plan.enabled
          ? 'On sale'
          : 'Withdrawn by admin',
      purchasable: Boolean(plan.purchasable),
      subscribers: Number.isInteger(plan.billedSubscribers) ? plan.billedSubscribers : 0,
      order: TIER_ORDER.indexOf(plan.tier) * 2 + (plan.interval === 'YEARLY' ? 1 : 0),
    }))
    .sort((a, b) => a.order - b.order);
