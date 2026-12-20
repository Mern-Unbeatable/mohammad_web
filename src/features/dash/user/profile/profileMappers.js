/**
 * Map API user ↔ ProfileSetupForm / ProfilePageContent shape.
 */
import { formatDate } from "@/shared/utils/dates/date";
import { PLAN_TIERS, planTier } from "@/shared/utils/plan/planTier";

const formatDisplayDate = (value) => {
  if (!value) return null;
  if (typeof value === "string" && !/^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value;
  }
  return formatDate(value, { format: "long", locale: "en-GB", fallback: String(value) });
};

const PAID_PLAN_KEYS = new Set(["MONTHLY", "YEARLY"]);

/** Display name from tier (Basic / Standard / Premium) plus billing interval. */
const formatPlanName = (subscription) => {
  const plan = String(subscription?.plan || "").toUpperCase();
  if (!plan || plan === "FREE") return "Free for 1 Year";

  const tierKey = planTier(subscription) ?? "BASIC";
  const label = PLAN_TIERS[tierKey].label;
  const cycle = subscription?.billingCycle;
  const interval =
    cycle && cycle !== "—"
      ? cycle
      : plan === "YEARLY"
        ? "Yearly"
        : plan === "MONTHLY"
          ? "Monthly"
          : null;

  return interval ? `${label} (${interval})` : label;
};

const formatStatusLabel = (status) => {
  if (!status) return "—";
  const key = String(status).toUpperCase();
  if (key === "ACTIVE") return "Active";
  if (key === "TRIAL") return "Trial";
  if (key === "CANCELLED" || key === "CANCELED") return "Cancelled";
  if (key === "EXPIRED") return "Expired";
  if (key === "PAST_DUE") return "Past due";
  return String(status);
};

export const emptyProfileForm = {
  firstName: "",
  lastName: "",
  title: "",
  company: "",
  city: "",
  country: "",
  email: "",
  phone: "",
  about: "",
  avatarUrl: "",
  coverUrl: "",
};

export function mapUserToForm(user) {
  const profile = user?.profile || {};
  return {
    firstName: profile.firstName || "",
    lastName: profile.lastName || "",
    title: profile.title || "",
    company: profile.company || "",
    city: profile.city || "",
    country: profile.country || "",
    email: user?.email || "",
    phone: profile.phone || "",
    // API serializes DB avatarUrl/coverUrl as avatar/coverPhoto
    about: profile.about || profile.aboutExtended || "",
    avatarUrl: profile.avatar || "",
    coverUrl: profile.coverPhoto || "",
  };
}

/**
 * Build PATCH /users/me body from form values (email is not updatable here).
 * Image fields must be avatarUrl/coverUrl to match backend zod schema.
 */
export function formToUpdatePayload(form) {
  const payload = {};
  if (form.firstName?.trim()) payload.firstName = form.firstName.trim();
  if (form.lastName?.trim()) payload.lastName = form.lastName.trim();
  if (form.title != null) payload.title = String(form.title).trim();
  if (form.company != null) payload.company = String(form.company).trim();
  if (form.city != null) payload.city = String(form.city).trim();
  if (form.country != null) payload.country = String(form.country).trim();
  if (form.phone != null) payload.phone = String(form.phone).trim();
  if (form.about != null) {
    payload.about = String(form.about).trim();
    // Consolidate into `about` so joined legacy aboutExtended does not duplicate
    payload.aboutExtended = "";
  }
  if (form.avatarUrl) payload.avatarUrl = String(form.avatarUrl).trim();
  if (form.coverUrl) payload.coverUrl = String(form.coverUrl).trim();
  return payload;
}

/** Map /users/me payload onto ProfilePageContent `user` props. */
export function toProfilePageUser(user) {
  if (!user) return null;
  const profile = user.profile || {};
  const name =
    profile.name ||
    [profile.firstName, profile.lastName].filter(Boolean).join(" ") ||
    user.email ||
    "Member";
  const subscription = user.subscription || {};
  const status = String(subscription.status || "").toUpperCase();
  const isActive = Boolean(
    subscription.isActive ?? ["ACTIVE", "TRIAL"].includes(status),
  );
  const cancelAtPeriodEnd = Boolean(subscription.cancelAtPeriodEnd);
  const planKey = String(subscription.plan || "").toUpperCase();
  const hasPaidPlan = Boolean(subscription.planCode) || PAID_PLAN_KEYS.has(planKey);
  // An expired account that never paid is an ended free trial.
  const trialEnded = status === "EXPIRED" && !hasPaidPlan;

  let membershipStatus = "free";
  if (status === "TRIAL" && isActive) membershipStatus = "trial";
  else if (status === "ACTIVE" && isActive) membershipStatus = "premium";
  else if (status === "CANCELLED" && isActive) membershipStatus = "cancelled";
  else if (status === "EXPIRED") membershipStatus = "expired";
  else if (status === "PAST_DUE") membershipStatus = "past_due";
  else if (status === "CANCELLED") membershipStatus = "cancelled";

  return {
    id: user.id,
    email: user.email || "",
    firstName: profile.firstName || "",
    lastName: profile.lastName || "",
    name,
    initials:
      profile.initials ||
      name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase())
        .join("") ||
      "MB",
    title: profile.title || "",
    company: profile.company || "",
    city: profile.city || "",
    country: profile.country || "",
    location: profile.location || profile.country || "",
    phone: profile.phone || "",
    about: profile.about || "",
    aboutExtended: profile.aboutExtended || "",
    avatar: profile.avatar || null,
    coverPhoto: profile.coverPhoto || null,
    connections: profile.connections ?? 0,
    membershipStatus,
    isActive,
    cancelAtPeriodEnd,
    trialEnded,
    trialDaysLeft: subscription.trialDaysLeft ?? 0,
    trialDaysTotal: subscription.trialDaysTotal ?? 365,
    subscription: {
      plan: subscription.plan || null,
      planCode: subscription.planCode || null,
      planName: formatPlanName(subscription),
      status: formatStatusLabel(subscription.status),
      statusKey: status,
      startDate: formatDisplayDate(subscription.startDate),
      startAt: subscription.startDate || null,
      renewalDate: formatDisplayDate(subscription.renewalDate),
      renewalAt: subscription.renewalDate || null,
      amount:
        subscription.amount != null
          ? `€${Number(subscription.amount).toFixed(2)}`
          : null,
      billingCycle: subscription.billingCycle || null,
      nextPayment: formatDisplayDate(subscription.nextPayment),
      nextPaymentAt: subscription.nextPayment || null,
      paymentMethod: subscription.paymentMethod || null,
      accessEndsAt: formatDisplayDate(
        subscription.accessEndsAt || subscription.renewalDate,
      ),
      accessAt: subscription.accessEndsAt || subscription.renewalDate || null,
      // ISO originals for the period progress bar (display fields are formatted).
      periodStartAt: subscription.startDate || null,
      periodEndAt:
        subscription.accessEndsAt || subscription.renewalDate || null,
      trialDaysLeft: subscription.trialDaysLeft ?? 0,
      trialDaysTotal: subscription.trialDaysTotal ?? 365,
      cancelAtPeriodEnd,
      isActive,
      trialEnded,
    },
    raw: user,
  };
}
