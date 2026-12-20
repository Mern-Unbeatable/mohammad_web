import { formatDate } from '@/shared/utils/dates/date';
import { BILLING_REFRESH, resolveBillingError } from './billingErrors';
import { say } from './subscriptionCopy';
import { SUBSCRIPTION_STATUS } from '../constant/constants';

export const CANCEL_FAILED_MESSAGE = 'Your subscription could not be cancelled. Please try again.';

/** What the backend-confirmed subscription says the cancellation did. */
export const CANCEL_OUTCOME = {
  /** Cancels at period end; access continues until `effectiveDate`. */
  SCHEDULED: 'scheduled',
  /** Access has already ended (e.g. a trial without billing). */
  ENDED: 'ended',
  /** Accepted while a payment is outstanding; access stays paused. */
  PAST_DUE: 'past_due',
  /** Accepted, but the confirmed state shows none of the above. */
  REQUESTED: 'requested',
};

export const formatAccessDate = (value, locale = 'en-GB') => formatDate(value, { format: 'short', locale });

/**
 * Classify the subscription returned by `POST /subscriptions/cancel`.
 *
 * @returns {{ kind: string, effectiveDate: string, tone: string, message: string } | null}
 */
export const cancellationOutcome = (confirmed, t, locale = 'en-GB') => {
  if (!confirmed) return null;
  const status = String(confirmed.status || '').toUpperCase();
  const effectiveDate = formatAccessDate(confirmed.accessEndsAt, locale);

  if (confirmed.cancelAtPeriodEnd && confirmed.isActive !== false) {
    return {
      kind: CANCEL_OUTCOME.SCHEDULED,
      effectiveDate,
      tone: 'success',
      message: effectiveDate
        ? say(
            t,
            'dash.subscriptionPage.notice.cancelScheduled',
            `Subscription cancelled. You keep full access until ${effectiveDate} and won't be charged again.`,
            { date: effectiveDate },
          )
        : say(
            t,
            'dash.subscriptionPage.notice.cancelScheduledOpen',
            "Subscription cancelled. You keep full access until the end of your billing period and won't be charged again.",
          ),
    };
  }

  if (status === SUBSCRIPTION_STATUS.PAST_DUE) {
    return {
      kind: CANCEL_OUTCOME.PAST_DUE,
      effectiveDate,
      tone: 'warning',
      message: say(
        t,
        'dash.subscriptionPage.notice.cancelPastDue',
        "Cancellation confirmed — your subscription won't renew. Premium access stays paused while the last payment is outstanding.",
      ),
    };
  }

  if (!confirmed.isActive) {
    return {
      kind: CANCEL_OUTCOME.ENDED,
      effectiveDate,
      tone: 'success',
      message: confirmed.planCode
        ? say(t, 'dash.subscriptionPage.notice.endedPaid', 'Your subscription has ended.')
        : say(t, 'dash.subscriptionPage.notice.endedTrial', 'Your free year has ended.'),
    };
  }

  return {
    kind: CANCEL_OUTCOME.REQUESTED,
    effectiveDate,
    tone: 'success',
    message: say(t, 'dash.subscriptionPage.notice.cancelReceived', 'Your cancellation request was received.'),
  };
};

/**
 * Guidance for a refused cancellation. The backend sends no billing code for
 * these (e.g. 400 "There is no active subscription to cancel"), so its message
 * is shown; a 400/404 without a code means the page was out of date and the
 * subscription is reloaded.
 *
 * @returns {{ message: string, refresh: string | null }}
 */
export const resolveCancelError = (error, t) => {
  const resolved = resolveBillingError(
    error,
    {},
    say(t, 'dash.subscriptionPage.errors.cancelFailed', CANCEL_FAILED_MESSAGE),
    t,
  );
  if (!error?.code && (error?.status === 400 || error?.status === 404)) {
    return { message: resolved.message, refresh: BILLING_REFRESH.SUBSCRIPTION };
  }
  return resolved;
};
