import { MESSAGES } from "../constant/constants";

/** Mirrors the server's `changePasswordSchema` so mistakes show before the request. */
export const PASSWORD_RULES = [
  { id: "length", label: "At least 8 characters", test: (value) => value.length >= 8 },
  { id: "upper", label: "One uppercase letter", test: (value) => /[A-Z]/.test(value) },
  { id: "number", label: "One number", test: (value) => /\d/.test(value) },
  { id: "symbol", label: "One symbol", test: (value) => /[^A-Za-z0-9]/.test(value) },
];

/** Each rule with whether `value` meets it. */
export const passwordChecks = (value = "") =>
  PASSWORD_RULES.map(({ id, label, test }) => ({ id, label, met: test(value) }));

/** Validation message for the password form, or null when it can be sent. */
export const passwordError = ({ current, next, confirm }) => {
  if (!current || !next || !confirm) return MESSAGES.PASSWORDS_MISSING;
  if (!PASSWORD_RULES.every(({ test }) => test(next))) return MESSAGES.PASSWORD_WEAK;
  if (next !== confirm) return MESSAGES.PASSWORDS_MISMATCH;
  if (next === current) return MESSAGES.PASSWORD_SAME;
  return null;
};

export const toPasswordPayload = ({ current, next, confirm }) => ({
  currentPassword: current,
  newPassword: next,
  confirmPassword: confirm,
});
