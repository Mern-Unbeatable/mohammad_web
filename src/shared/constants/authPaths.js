/** Browser paths for guest auth pages. API endpoints stay under `/auth/*` on the server. */
export const LOGIN_PATH = '/auth/login';
export const REGISTER_PATH = '/auth/register';
export const FORGOT_PASSWORD_PATH = '/auth/forgot-password';
export const RESET_PASSWORD_PATH = '/auth/reset-password';
export const CONTACT_SUPPORT_PATH = '/auth/contact-support';

export const LEGACY_AUTH_REDIRECTS = [
  { from: '/login', to: LOGIN_PATH },
  { from: '/join', to: REGISTER_PATH },
  { from: '/forgot-password', to: FORGOT_PASSWORD_PATH },
  { from: '/reset-password', to: RESET_PASSWORD_PATH },
  { from: '/contact-support', to: CONTACT_SUPPORT_PATH },
];
