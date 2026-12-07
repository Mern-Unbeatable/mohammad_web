import { getApiErrorMessage } from '@/config';
import { DENIAL_CODES, SUBSCRIPTION_ERROR_CODES } from './entitlementCatalog';

const KNOWN_CODES = new Set(Object.values(SUBSCRIPTION_ERROR_CODES));
const DENIALS = new Set(Object.values(DENIAL_CODES));

/**
 * Billing code of a normalized API error. The backend puts it in
 * `error.details.code` (the top-level `code` is the generic HTTP one, e.g. FORBIDDEN).
 */
export const getSubscriptionErrorCode = (err) => {
  const detailsCode = err?.details?.code;
  if (typeof detailsCode === 'string') return detailsCode;
  return KNOWN_CODES.has(err?.code) ? err.code : null;
};

/** Feature key the backend denied (`details.feature`), when present. */
export const getDeniedFeature = (err) =>
  typeof err?.details?.feature === 'string' ? err.details.feature : null;

/** True for a 403 from a feature gate (subscription, upgrade or supplier plan required). */
export const isFeatureDenial = (err) =>
  err?.status === 403 && DENIALS.has(getSubscriptionErrorCode(err));

/** Serializable error for thunks: keeps the backend code instead of only the message. */
export const toSubscriptionError = (err, fallback) => ({
  message: getApiErrorMessage(err, fallback),
  code: getSubscriptionErrorCode(err),
  status: err?.status ?? null,
});
