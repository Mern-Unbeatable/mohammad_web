import { ShieldCheck, UserRound } from "lucide-react";

export const PROFILE_PATH = "/admin/profile";

export const PAGE_TITLE = "My Profile";
export const PAGE_SUBTITLE = "Manage your account details and how you sign in.";

/* ---------- Tabs (`/admin/profile?tab=security`) ---------- */

export const TAB_PARAM = "tab";

export const PROFILE_TAB = { ACCOUNT: "account", SECURITY: "security" };

export const PROFILE_TABS = [
  { id: PROFILE_TAB.ACCOUNT, label: "Account", icon: UserRound },
  { id: PROFILE_TAB.SECURITY, label: "Security", icon: ShieldCheck },
];

export const EMPTY_PASSWORDS = { current: "", next: "", confirm: "" };

export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp";
export const IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

export const DEFAULT_INITIALS = "AD";

export const MESSAGES = {
  NAME_REQUIRED: "Name is required",
  PROFILE_UPDATED: "Profile updated",
  BAD_IMAGE: "Please upload a JPG, PNG, or WebP image",
  AVATAR_UPDATED: "Profile photo updated",
  PASSWORDS_MISSING: "Fill in all password fields",
  PASSWORD_WEAK: "Your new password does not meet all the requirements",
  PASSWORDS_MISMATCH: "New passwords do not match",
  PASSWORD_SAME: "Choose a new password that is different from your current one",
  PASSWORD_UPDATED: "Password updated",
};
