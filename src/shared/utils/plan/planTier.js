import { Crown, Sparkles, Zap } from "lucide-react";
import { coverGradientClass } from "../gradient/coverGradient";

/**
 * Look per membership tier, in the logo's colours (the same as the plan cards on /subscription):
 * blue (Basic), magenta (Standard) and orange (Premium). Full class strings so Tailwind sees them.
 */
export const PLAN_TIERS = {
  BASIC: {
    label: "Basic",
    Icon: Zap,
    gradient: "from-[#0b4f94] via-[#0876c4] to-[#0a90dc]",
    badge: "bg-[#E6F1FB] text-[#0876C4]",
    surface: "bg-[#E6F1FB]",
  },
  STANDARD: {
    label: "Standard",
    Icon: Sparkles,
    gradient: "from-[#8f1f7e] via-[#c2185b] to-[#e8236d]",
    badge: "bg-[#FCE8F1] text-[#C2185B]",
    surface: "bg-[#FCE8F1]",
  },
  PREMIUM: {
    label: "Premium",
    Icon: Crown,
    gradient: "from-[#c9560c] via-[#ee7f12] to-[#f59a1c]",
    badge: "bg-[#FEF3E8] text-[#E67E22]",
    surface: "bg-[#FEF3E8]",
  },
};

/**
 * Tier behind a subscription, read from its plan code (`MEMBER_STANDARD_MONTHLY`); the original
 * codes (`MEMBER_MONTHLY`, `MEMBER_YEARLY`) are Basic. `null` when there is no paid plan code
 * (free trial, no subscription).
 */
export const planTier = (subscription) => {
  const code = String(subscription?.planCode || "").toUpperCase();
  if (!code) return null;
  if (code.includes("PREMIUM")) return "PREMIUM";
  if (code.includes("STANDARD")) return "STANDARD";
  return "BASIC";
};

/** A member whose plan currently gives access (active, or cancelled but not yet ended). */
const hasLivePlan = (user) =>
  user?.membershipStatus === "premium" ||
  (user?.membershipStatus === "cancelled" && user?.isActive !== false);

/**
 * Cover background for a member without a cover photo: the colour of their plan while it is
 * live, otherwise the stable per-member colour.
 */
export const memberCoverClass = (user) => {
  const tier = hasLivePlan(user) ? planTier(user?.subscription) : null;
  return tier
    ? `bg-gradient-to-br ${PLAN_TIERS[tier].gradient}`
    : coverGradientClass(user?.id || user?.name);
};
