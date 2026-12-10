import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { runResume } from "@/modules/dash/user/subscription";

/**
 * Undo a scheduled cancellation behind a confirm dialog. The success toast is
 * shown only when the backend confirms the subscription is active again.
 */
export function useResumeSubscription({ canResume }) {
  const dispatch = useDispatch();
  const { saving } = useSelector((state) => state.userSubscriptions);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const confirm = async () => {
    if (!canResume || saving) return;
    const result = await runResume({ dispatch });
    if (result.status === "skipped") return;
    setConfirmOpen(false);
    if (result.status === "failed") toast.error(result.message);
    else if (result.outcome?.kind === "resumed") toast.success(result.outcome.message);
    else toast(result.outcome?.message);
  };

  return {
    saving,
    confirmOpen,
    open: () => {
      if (canResume && !saving) setConfirmOpen(true);
    },
    close: () => {
      if (!saving) setConfirmOpen(false);
    },
    confirm,
  };
}
