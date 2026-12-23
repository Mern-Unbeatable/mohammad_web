export const RESET_PASSWORD_PATH = '/reset-password';
export const LOGIN_PATH = '/login';
export const FORGOT_PASSWORD_PATH = '/forgot-password';

/** Reset tokens are 32 random bytes, hex-encoded. */
export const TOKEN_PATTERN = /^[a-f0-9]{64}$/i;

export const RESET_STATUS = {
  CHECKING: 'checking',
  VALID: 'valid',
  INVALID: 'invalid',
  ERROR: 'error',
  DONE: 'done',
};

/** Message constants are i18n keys; render them with `t()`. */
export const PASSWORD_RULES_MESSAGE = 'auth.resetPassword.errors.passwordRules';
export const PASSWORD_MISMATCH_MESSAGE = 'auth.resetPassword.errors.passwordMismatch';
export const RESET_SUCCESS_MESSAGE = 'auth.resetPassword.success';

export const INVALID_LINK_MESSAGE = 'auth.resetPassword.errors.invalidLink';
export const MISSING_LINK_MESSAGE = 'auth.resetPassword.errors.missingLink';
export const CHECK_FAILED_MESSAGE = 'auth.resetPassword.errors.checkFailed';

const heading = (status) => [
  `auth.resetPassword.headings.${status}.title`,
  `auth.resetPassword.headings.${status}.subtitle`,
];

/** Status → [heading, subheading] keys. */
export const HEADINGS = {
  checking: heading('checking'),
  valid: heading('valid'),
  invalid: heading('invalid'),
  error: heading('error'),
  done: heading('done'),
};

export const PRIMARY_BUTTON_CLASS =
  'flex w-full items-center justify-center rounded-md bg-primary py-3 text-[15px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60';
