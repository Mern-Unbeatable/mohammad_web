/* ---------- Routes ---------- */

export const PROFILE_PATH = "/profile";
export const SUBSCRIPTION_PATH = "/subscription";

/* ---------- Profile page ---------- */

/** Membership statuses with a subscription to show (running, ended or overdue); not "free". */
export const SUBSCRIPTION_CARD_STATUSES = ["premium", "trial", "cancelled", "expired", "past_due"];

export const MY_REPORTS_QUERY = { page: 1, pageSize: 10, sort: "desc" };

export const DELETE_POST_DESCRIPTION =
  "This will permanently remove this post, including its comments and reactions. This action cannot be undone.";

/* ---------- Subscription card ---------- */

/** Shown for any subscription field the API left empty. */
export const EMPTY_VALUE = "—";

export const EMPTY_SUBSCRIPTION = {
  planName: EMPTY_VALUE,
  status: EMPTY_VALUE,
  startDate: EMPTY_VALUE,
  renewalDate: EMPTY_VALUE,
  amount: EMPTY_VALUE,
  billingCycle: EMPTY_VALUE,
  nextPayment: EMPTY_VALUE,
  paymentMethod: EMPTY_VALUE,
};

export const SUBSCRIPTION_STATUS_CLASS = {
  ACTIVE: "bg-green-secondary text-green-primary",
  TRIAL: "bg-[#FEF9E6] text-[#B8860B]",
  CANCELLED: "bg-[#FEF3E8] text-[#E67E22]",
};
export const SUBSCRIPTION_STATUS_FALLBACK_CLASS = "bg-[#FEE2E2] text-[#DC2626]";

/* ---------- Profile setup ---------- */

export const PROFILE_IMAGE_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

/** `accept` attribute for the avatar / cover file inputs. */
export const PROFILE_IMAGE_ACCEPT = [...PROFILE_IMAGE_MIME_TYPES].join(",");

export const PROFILE_IMAGE_HINTS = {
  avatar: "JPG, PNG or WebP · 400×400px",
  cover: "JPG, PNG or WebP · 1600×600px",
  summary: "Photo 400×400px · Cover 1600×600px · JPG, PNG or WebP",
};
