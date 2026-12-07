import { getPasswordChecks, isStrongPassword } from "@/shared/utils/auth/passwordRules";
import { IMAGE_MIME, MESSAGES, PROFILE_TAB, PROFILE_TABS } from "../constant/constants";

/** Validation message for a picked avatar, or null when it is usable. */
export const avatarFileError = (file) => (IMAGE_MIME.has(file.type) ? null : MESSAGES.BAD_IMAGE);

/** Tab named by `?tab=`, falling back to the first one for missing or unknown values. */
export const resolveProfileTab = (value) =>
  PROFILE_TABS.some((tab) => tab.id === value) ? value : PROFILE_TAB.ACCOUNT;

/** What a new password needs (same rules as the server), each with whether `value` meets it. */
export const PASSWORD_REQUIREMENTS = [
  "At least 8 characters",
  "One uppercase letter",
  "One number",
  "One symbol",
];

export const passwordChecks = (value = "") =>
  getPasswordChecks(value).map((met, index) => ({
    id: PASSWORD_REQUIREMENTS[index],
    label: PASSWORD_REQUIREMENTS[index],
    met,
  }));

/** Validation message for the password form, or null when it can be sent. */
export const passwordError = ({ current, next, confirm }) => {
  if (!current || !next || !confirm) return MESSAGES.PASSWORDS_MISSING;
  if (!isStrongPassword(next)) return MESSAGES.PASSWORD_WEAK;
  if (next !== confirm) return MESSAGES.PASSWORDS_MISMATCH;
  if (next === current) return MESSAGES.PASSWORD_SAME;
  return null;
};

export const toPasswordPayload = ({ current, next, confirm }) => ({
  currentPassword: current,
  newPassword: next,
  confirmPassword: confirm,
});

/** The name field differs from the saved name (ignoring surrounding spaces). */
export const nameChanged = (name, savedName) => String(name ?? "").trim() !== String(savedName ?? "").trim();
