/**
 * Once-per-login-session flag for the expired-subscription modal.
 * Pending is set on successful login/register; shown survives refresh so the
 * dialog does not reopen until the next login. A module flag recovers React
 * Strict Mode remounts without re-showing after a full page reload.
 */

const PENDING_KEY = "labunity.expiredSubscriptionModal.pending";
const SHOWN_KEY = "labunity.expiredSubscriptionModal.shownUserId";

/** In-memory: survives Strict Mode remounts, cleared on full page reload. */
let openedInThisJsRuntime = false;

const canUseStorage = () =>
  typeof window !== "undefined" && typeof window.sessionStorage !== "undefined";

export const markExpiredSubscriptionModalPending = () => {
  openedInThisJsRuntime = false;
  if (!canUseStorage()) return;
  try {
    window.sessionStorage.setItem(PENDING_KEY, "1");
    window.sessionStorage.removeItem(SHOWN_KEY);
  } catch {
    // Private mode / quota — fail open (modal may not show once).
  }
};

export const clearExpiredSubscriptionModalSession = () => {
  openedInThisJsRuntime = false;
  if (!canUseStorage()) return;
  try {
    window.sessionStorage.removeItem(PENDING_KEY);
    window.sessionStorage.removeItem(SHOWN_KEY);
  } catch {
    // ignore
  }
};

export const wasExpiredSubscriptionModalShown = (userId) => {
  if (!userId || !canUseStorage()) return false;
  try {
    return window.sessionStorage.getItem(SHOWN_KEY) === String(userId);
  } catch {
    return false;
  }
};

export const isExpiredSubscriptionModalPending = () => {
  if (!canUseStorage()) return false;
  try {
    return window.sessionStorage.getItem(PENDING_KEY) === "1";
  } catch {
    return false;
  }
};

export const isExpiredSubscriptionModalOpenInRuntime = () => openedInThisJsRuntime;

/** Call when the modal is opened for this user (consumes the login pending flag). */
export const markExpiredSubscriptionModalShown = (userId) => {
  openedInThisJsRuntime = true;
  if (!userId || !canUseStorage()) return;
  try {
    window.sessionStorage.setItem(SHOWN_KEY, String(userId));
    window.sessionStorage.removeItem(PENDING_KEY);
  } catch {
    // ignore
  }
};

/** Test helper — reset module state between cases. */
export const __resetExpiredSubscriptionModalRuntimeForTests = () => {
  openedInThisJsRuntime = false;
};
