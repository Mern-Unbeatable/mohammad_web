import { Navigate } from 'react-router';
import AuthLayout from '@/layouts/AuthLayout';
import { GuestOnly } from '@/shared/router/guards';
import LoginView from '@/modules/auth/login/pages/LoginView';
import RegisterView from '@/modules/auth/register/pages/RegisterView';
import ForgotPasswordView from '@/modules/auth/forgot-password/pages/ForgotPasswordView';
import ResetPasswordView from '@/modules/auth/reset-password/pages/ResetPasswordView';
import ContactSupportView from '@/modules/auth/contact-support/pages/ContactSupportView';
import LegacyAuthRedirect from '@/shared/router/utils/LegacyAuthRedirect';
import {
  CONTACT_SUPPORT_PATH,
  FORGOT_PASSWORD_PATH,
  LEGACY_AUTH_REDIRECTS,
  LOGIN_PATH,
  REGISTER_PATH,
  RESET_PASSWORD_PATH,
} from '@/shared/constants/authPaths';

/**
 * Guest pages share one `AuthLayout` instance. Contact support also uses the
 * auth shell but stays outside `GuestOnly`: suspended, signed-in users must reach it.
 */
export const authRoutes = [
  {
    element: <GuestOnly />,
    handle: { guestOnly: true },
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: '/auth', element: <Navigate to={LOGIN_PATH} replace /> },
          { path: LOGIN_PATH, element: <LoginView />, handle: { title: 'Sign in' } },
          { path: REGISTER_PATH, element: <RegisterView />, handle: { title: 'Create account' } },
          {
            path: FORGOT_PASSWORD_PATH,
            element: <ForgotPasswordView />,
            handle: { title: 'Forgot password' },
          },
          {
            path: RESET_PASSWORD_PATH,
            element: <ResetPasswordView />,
            handle: { title: 'Reset password' },
          },
          {
            // Path token resists email-client redirects that break `?token=` links.
            path: `${RESET_PASSWORD_PATH}/:token`,
            element: <ResetPasswordView />,
            handle: { title: 'Reset password' },
          },
        ],
      },
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      {
        path: CONTACT_SUPPORT_PATH,
        element: <ContactSupportView />,
        handle: { title: 'Contact support' },
      },
    ],
  },
  ...LEGACY_AUTH_REDIRECTS.map(({ from, to }) => ({
    path: from,
    element: <LegacyAuthRedirect to={to} />,
  })),
  {
    path: '/reset-password/:token',
    element: <LegacyAuthRedirect to={RESET_PASSWORD_PATH} />,
  },
];
