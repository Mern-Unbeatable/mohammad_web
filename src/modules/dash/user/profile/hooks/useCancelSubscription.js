import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { runCancellation } from "@/modules/dash/user/subscription";

/**
 * Cancel the signed-in account's subscription behind a confirm dialog. The
 * toast reports the backend-confirmed outcome (scheduled with its date, or ended).
 */
export function useCancelSubscription({ canCancel }) {
  const dispatch = useDispatch();
  const { saving } = useSelector((state) => state.userSubscriptions);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const confirm = async () => {
    if (!canCancel || saving) return;
    const result = await runCancellation({ dispatch });
    if (result.status === "skipped") return;
    setConfirmOpen(false);
    if (result.status === "done") toast.success(result.outcome?.message || "Subscription cancelled");
    else toast.error(result.message);
  };

  return {
    saving,
    confirmOpen,
    open: () => {
      if (canCancel && !saving) setConfirmOpen(true);
    },
    close: () => {
      if (!saving) setConfirmOpen(false);
    },
    confirm,
  };
}
