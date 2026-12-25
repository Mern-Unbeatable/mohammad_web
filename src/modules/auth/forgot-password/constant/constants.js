export { LOGIN_PATH } from '@/shared/constants/authPaths';

/** Matches the server's per-account cooldown between reset emails. */
export const RESEND_COOLDOWN_SECONDS = 60;

export const SENT_SUCCESS_MESSAGE = 'auth.forgotPassword.sentSuccess';

/** [heading, subheading] keys before and after the link is sent. */
export const HEADINGS = {
  form: ['auth.forgotPassword.headings.form.title', 'auth.forgotPassword.headings.form.subtitle'],
  sent: ['auth.forgotPassword.headings.sent.title', 'auth.forgotPassword.headings.sent.subtitle'],
};
