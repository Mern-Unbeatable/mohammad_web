import { BILLING_REFRESH, resolveBillingError } from './billingErrors';
import { formatAccessDate } from './cancellation';
import { say } from './subscriptionCopy';
import { SUBSCRIPTION_STATUS } from '../constant/constants';

export const RESUME_FAILED_MESSAGE = 'Your subscription could not be resumed. Please try again.';

/** What the backend-confirmed subscription says the resume did. */
export const RESUME_OUTCOME = {
  /** Active again with no cancellation scheduled. */
  RESUMED: 'resumed',
  /** The response still shows a scheduled cancellation or no access. */
  UNCONFIRMED: 'unconfirmed',
};

/**
 * Classify the subscription returned by `POST /subscriptions/resume`. Success is
 * only reported when the backend shows an active subscription without a
 * scheduled cancellation.
 *
 * @returns {{ kind: string, effectiveDate: string, tone: string, message: string } | null}
 */
export const resumeOutcome = (confirmed, t, locale = 'en-GB') => {
  if (!confirmed) return null;
  const status = String(confirmed.status || '').toUpperCase();
  const effectiveDate = formatAccessDate(confirmed.accessEndsAt, locale);

  if (status === SUBSCRIPTION_STATUS.ACTIVE && confirmed.isActive && !confirmed.cancelAtPeriodEnd) {
    return {
      kind: RESUME_OUTCOME.RESUMED,
      effectiveDate,
      tone: 'success',
      message: effectiveDate
        ? say(
            t,
            'dash.subscriptionPage.notice.resumed',
            `Subscription resumed — the scheduled cancellation was removed. Your plan renews on ${effectiveDate}.`,
            { date: effectiveDate },
          )
        : say(
            t,
            'dash.subscriptionPage.notice.resumedOpen',
            'Subscription resumed — the scheduled cancellation was removed. Your plan will renew automatically.',
          ),
    };
  }

  return {
    kind: RESUME_OUTCOME.UNCONFIRMED,
    effectiveDate,
    tone: 'warning',
    message: say(
      t,
      'dash.subscriptionPage.notice.resumeUnconfirmed',
      "We couldn't confirm that the cancellation was removed. Your subscription details have been refreshed.",
    ),
  };
};

/**
 * Guidance for a refused resume. Billing codes (`NOTHING_TO_RESUME`,
 * `SUBSCRIPTION_ENDED`, `SUBSCRIPTION_OUT_OF_SYNC`, …) use the shared guidance and
 * reload the subscription; a code-less 400/404 (e.g. Stripe not configured)
 * shows the backend message and reloads too.
 *
 * @returns {{ message: string, refresh: string | null }}
 */
export const resolveResumeError = (error, t) => {
  const resolved = resolveBillingError(
    error,
    {},
    say(t, 'dash.subscriptionPage.errors.resumeFailed', RESUME_FAILED_MESSAGE),
    t,
  );
  if (!error?.code && (error?.status === 400 || error?.status === 404)) {
    return { message: resolved.message, refresh: BILLING_REFRESH.SUBSCRIPTION };
  }
  return resolved;
};
