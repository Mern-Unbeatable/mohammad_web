import { CreditCard, Eye, RefreshCw, RotateCcw, Trash2, XCircle } from "lucide-react";
import { AD_STATUS } from "../constant/constants";

/**
 * Table row actions by status:
 * - Pending payment → resume payment, or delete the unpaid draft
 * - Pending / Active → cancel (withdraw)
 * - Rejected        → resubmit, or delete
 * - Expired         → renew (fresh create), or delete
 * - Cancelled       → delete
 */
export const getAdRowActions = (
  row,
  { onDetails, onResubmit, onRenew, onPay, onCancel, onDelete, t },
) => {
  const label = (key, fallback) => (t ? t(key) : fallback);
  const actions = [
    {
      id: "details",
      label: label("supplier.ads.seeDetails", "See Details"),
      icon: Eye,
      onClick: () => onDetails(row.id),
    },
  ];

  if (row.status === AD_STATUS.PENDING_PAYMENT) {
    actions.push({
      id: "pay",
      label: label("supplier.ads.payNow", "Pay now"),
      icon: CreditCard,
      onClick: () => onPay(row.id),
    });
    actions.push({
      id: "delete",
      label: label("supplier.ads.delete", "Delete"),
      icon: Trash2,
      variant: "danger",
      onClick: () => onDelete(row.id),
    });
  }

  if (row.status === AD_STATUS.PENDING || row.status === AD_STATUS.ACTIVE) {
    actions.push({
      id: "cancel",
      label: label("supplier.ads.cancel", "Cancel"),
      icon: XCircle,
      variant: "danger",
      onClick: () => onCancel(row.id),
    });
  }

  if (row.status === AD_STATUS.REJECTED) {
    actions.push({
      id: "resubmit",
      label: label("supplier.ads.resubmit", "Resubmit"),
      icon: RotateCcw,
      onClick: () => onResubmit(row.id),
    });
    actions.push({
      id: "delete",
      label: label("supplier.ads.delete", "Delete"),
      icon: Trash2,
      variant: "danger",
      onClick: () => onDelete(row.id),
    });
  }

  if (row.status === AD_STATUS.EXPIRED) {
    actions.push({
      id: "renew",
      label: label("supplier.ads.renew", "Renew"),
      icon: RefreshCw,
      onClick: () => onRenew(),
    });
    actions.push({
      id: "delete",
      label: label("supplier.ads.delete", "Delete"),
      icon: Trash2,
      variant: "danger",
      onClick: () => onDelete(row.id),
    });
  }

  if (row.status === AD_STATUS.CANCELLED) {
    actions.push({
      id: "delete",
      label: label("supplier.ads.delete", "Delete"),
      icon: Trash2,
      variant: "danger",
      onClick: () => onDelete(row.id),
    });
  }

  return actions;
};
