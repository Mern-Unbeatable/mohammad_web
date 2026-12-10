import { CreditCard, ShieldCheck, UserRound } from "lucide-react";

/* ---------- Routes ---------- */

export const SETTINGS_PATH = "/settings";
export const EDIT_PROFILE_PATH = "/profile/edit";
export const SUBSCRIPTION_PATH = "/subscription";

/* ---------- Tabs (`/settings?tab=security`) ---------- */

export const TAB_PARAM = "tab";

export const SETTINGS_TAB = {
  ACCOUNT: "account",
  SECURITY: "security",
  SUBSCRIPTION: "subscription",
};

export const SETTINGS_TABS = [
  { id: SETTINGS_TAB.ACCOUNT, label: "Account", icon: UserRound },
  { id: SETTINGS_TAB.SECURITY, label: "Security", icon: ShieldCheck },
  { id: SETTINGS_TAB.SUBSCRIPTION, label: "Subscription", icon: CreditCard },
];

/* ---------- Account ---------- */

/** Shown for any account field the API left empty. */
export const EMPTY_VALUE = "—";

/* ---------- Password ---------- */

export const EMPTY_PASSWORDS = { current: "", next: "", confirm: "" };

export const MESSAGES = {
  PASSWORDS_MISSING: "Fill in all password fields",
  PASSWORD_WEAK: "Your new password does not meet all the requirements",
  PASSWORDS_MISMATCH: "New passwords do not match",
  PASSWORD_SAME: "Choose a new password that is different from your current one",
  PASSWORD_UPDATED: "Password updated",
  PASSWORD_FAILED: "Could not update your password",
};
