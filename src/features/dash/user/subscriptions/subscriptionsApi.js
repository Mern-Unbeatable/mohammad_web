import {
  crudService,
  API_ENDPOINTS,
  unwrapApiData,
  getApiErrorMessage,
} from "@/config";
import { toPlanChangeResult, unwrapSubscribePayload } from "./subscriptionsMappers";

/**
 * User subscriptions HTTP helpers — no Redux. Used by subscriptionsThunks.
 */

export async function getMySubscription() {
  const response = await crudService.get(API_ENDPOINTS.USER.SUBSCRIPTIONS.ME);
  return unwrapApiData(response) || response;
}

export async function getEntitlements() {
  const response = await crudService.get(
    API_ENDPOINTS.USER.SUBSCRIPTIONS.ENTITLEMENTS,
  );
  return unwrapApiData(response) || response;
}

export async function getPlans() {
  const response = await crudService.get(
    API_ENDPOINTS.PUBLIC.SUBSCRIPTION_PLANS,
  );
  return unwrapApiData(response) || response;
}

/** `selection`: `{ planCode }`, `{ plan: "MONTHLY" | "YEARLY" }`, or the legacy plan string. */
export async function subscribe(selection) {
  const payload = typeof selection === "string" ? { plan: selection } : selection;
  const response = await crudService.post(
    API_ENDPOINTS.USER.SUBSCRIPTIONS.SUBSCRIBE,
    payload,
  );
  const data = unwrapApiData(response) || response;
  return unwrapSubscribePayload(data);
}

/** Switch the live paid subscription to `planCode` (backend catalogue code). */
export async function changePlan(planCode) {
  const response = await crudService.post(
    API_ENDPOINTS.USER.SUBSCRIPTIONS.CHANGE_PLAN,
    { planCode },
  );
  return toPlanChangeResult(unwrapApiData(response) || response);
}

export async function confirmCheckout(sessionId) {
  const response = await crudService.post(
    API_ENDPOINTS.USER.SUBSCRIPTIONS.CONFIRM_CHECKOUT,
    { sessionId },
  );
  return unwrapApiData(response) || response;
}

export async function cancelSubscription() {
  const response = await crudService.post(
    API_ENDPOINTS.USER.SUBSCRIPTIONS.CANCEL,
  );
  return unwrapApiData(response) || response;
}

export { getApiErrorMessage };
