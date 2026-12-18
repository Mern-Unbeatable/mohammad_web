import { COMMUNITY_FEATURE_KEYS, FEATURE_KEYS } from '../entitlementCatalog';

/**
 * Raw `GET /subscriptions/entitlements` payloads as the backend sends them
 * (`describeEntitlements` in server/src/modules/entitlements/entitlementService.ts).
 */
const features = (decide) =>
  FEATURE_KEYS.map((key) => {
    const decision = decide(key);
    return { key, label: key, ...decision };
  });

const allowAll = (source) => features(() => ({ allowed: true, source }));
const denyAll = (code = 'SUBSCRIPTION_REQUIRED') => features(() => ({ allowed: false, code }));

/** Inactive membership: community keys allowed, everything else denied. */
const communityOnly = () =>
  features((key) =>
    COMMUNITY_FEATURE_KEYS.includes(key)
      ? { allowed: true, source: 'COMMUNITY_BASE' }
      : { allowed: false, code: 'SUBSCRIPTION_REQUIRED' },
  );

const subscription = (overrides) => ({
  productFamily: 'MEMBER',
  planCode: null,
  tier: null,
  status: 'TRIAL',
  isActive: true,
  accessEndsAt: '2027-02-01T00:00:00.000Z',
  ...overrides,
});

const base = (overrides) => ({
  role: 'USER',
  profileType: 'LABORATORY',
  activeGrants: [],
  supplierPlanEnforcement: false,
  ...overrides,
});

export const ENTITLEMENT_PAYLOADS = {
  trial: base({ subscription: subscription({}), features: allowAll('TRIAL') }),
  paid: base({
    subscription: subscription({ status: 'ACTIVE', planCode: 'MEMBER_MONTHLY', tier: 'BASIC' }),
    features: allowAll('SUBSCRIPTION'),
  }),
  expiredTrial: base({
    subscription: subscription({ status: 'EXPIRED', isActive: false }),
    features: communityOnly(),
  }),
  expiredPaid: base({
    subscription: subscription({
      status: 'EXPIRED',
      isActive: false,
      planCode: 'MEMBER_YEARLY',
      tier: 'BASIC',
    }),
    features: communityOnly(),
  }),
  pastDue: base({
    subscription: subscription({
      status: 'PAST_DUE',
      isActive: false,
      planCode: 'MEMBER_MONTHLY',
      tier: 'BASIC',
    }),
    features: communityOnly(),
  }),
  noSubscription: base({ subscription: null, features: communityOnly() }),
  /** Legacy fixture: every feature denied (error / regression cases). */
  denyAll: base({
    subscription: subscription({ status: 'EXPIRED', isActive: false }),
    features: denyAll(),
  }),
  supplier: base({
    role: 'SUPPLIER',
    profileType: 'SUPPLIER',
    subscription: subscription({ productFamily: 'SUPPLIER' }),
    features: allowAll('SUPPLIER_ROLE'),
  }),
  admin: base({ role: 'ADMIN', profileType: null, subscription: null, features: allowAll('ADMIN') }),
  upgrade: base({
    subscription: subscription({ status: 'ACTIVE', planCode: 'MEMBER_MONTHLY', tier: 'BASIC' }),
    features: features((key) =>
      key === 'marketplace.sell'
        ? { allowed: false, code: 'PLAN_UPGRADE_REQUIRED' }
        : { allowed: true, source: 'SUBSCRIPTION' },
    ),
  }),
};

/** A normalized API error as produced by `normalizeAxiosError` for a gated 403. */
export const featureDenialError = (feature, code = 'SUBSCRIPTION_REQUIRED') => ({
  status: 403,
  code: 'FORBIDDEN',
  message: 'An active subscription is required to access this feature',
  details: { code, feature },
});
