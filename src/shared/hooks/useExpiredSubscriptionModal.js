import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useSelector } from "react-redux";
import { MEMBER_SUBSCRIPTION_PATH, ROLE_HOME_PATH } from "@/shared/constants/roles";
import { useSubscriptionAccess } from "@/shared/hooks/useSubscriptionAccess";
import {
  isExpiredSubscriptionModalOpenInRuntime,
  isExpiredSubscriptionModalPending,
  markExpiredSubscriptionModalShown,
  wasExpiredSubscriptionModalShown,
} from "@/shared/utils/expiredSubscriptionModalSession";

/** Delay after login before the expired-subscription modal appears. */
const OPEN_DELAY_MS = 10_000;

/**
 * Opens the expired-subscription modal once after login for USER members
 * whose backend subscription status is EXPIRED. Admin/Supplier never qualify
 * (this hook is only mounted in UserLayout). Refresh/navigation reuse the
 * session flag so the dialog does not reopen until the next login.
 */
export const useExpiredSubscriptionModal = () => {
  const navigate = useNavigate();
  const userId = useSelector((state) => state.auth?.user?.id ?? state.userProfile?.user?.id);
  const role = useSelector(
    (state) => state.auth?.user?.role ?? state.userProfile?.user?.role,
  );
  const { loaded, status } = useSubscriptionAccess();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!loaded || !userId) return;
    if (String(role || "").toUpperCase() !== "USER") return;
    if (String(status || "").toUpperCase() !== "EXPIRED") return;

    // Strict Mode remount / already opened this runtime: show immediately.
    if (isExpiredSubscriptionModalOpenInRuntime()) {
      setOpen(true);
      return;
    }

    if (wasExpiredSubscriptionModalShown(userId)) return;
    if (!isExpiredSubscriptionModalPending()) return;

    const timer = window.setTimeout(() => {
      markExpiredSubscriptionModalShown(userId);
      setOpen(true);
    }, OPEN_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [loaded, userId, role, status]);

  const close = useCallback(() => setOpen(false), []);

  const exploreCommunity = useCallback(() => {
    setOpen(false);
    if (typeof window !== "undefined" && window.location.pathname !== ROLE_HOME_PATH.USER) {
      navigate(ROLE_HOME_PATH.USER);
    }
  }, [navigate]);

  const renewSubscription = useCallback(() => {
    setOpen(false);
    navigate(MEMBER_SUBSCRIPTION_PATH);
  }, [navigate]);

  return {
    open,
    onClose: close,
    onExploreCommunity: exploreCommunity,
    onRenewSubscription: renewSubscription,
  };
};

export default useExpiredSubscriptionModal;
