import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { Loader2, Mail } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/shared/hooks/useAuth';
import { MEMBER_SUBSCRIPTION_PATH } from '@/shared/constants/roles';
import { getSafeRedirectPath } from '@/shared/router/utils/safeRedirect';
import { CONTACT_PATH } from '@/modules/public/contact';
import SuspensionNotice from '../components/SuspensionNotice';
import { Checkbox, FormLabel, Input, PasswordInput } from '@/components/form-controls';
import { useT } from '@/i18n';

const LoginView = () => {
  const t = useT();
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loading, homePath } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [suspension, setSuspension] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuspension(null);

    const result = await login({
      email,
      password,
      remember: keepSignedIn,
    });

    if (!result.ok) {
      toast.error(result.error || t('auth.login.errorFallback'));
      if (result.suspension) setSuspension({ ...result.suspension, email: email.trim() });
      return;
    }

    toast.success(t('auth.login.success'));
    const fallback = result.redirectTo || homePath;
    // Expired members land on /feed (community); do not bounce them into a gated `from` path.
    const target =
      fallback === MEMBER_SUBSCRIPTION_PATH
        ? MEMBER_SUBSCRIPTION_PATH
        : getSafeRedirectPath(location.state?.from, fallback);
    navigate(target, { replace: true });
  };

  return (
    <section className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-6 sm:py-12">
      <div className="w-full max-w-[500px]">
        {suspension ? (
          <SuspensionNotice reason={suspension.reason} email={suspension.email} />
        ) : null}

        <div className="mb-8 text-center">
          <h1 className="text-[32px] font-bold tracking-[-0.02em] text-deep-blue sm:text-[36px]">
            {t('auth.login.title')}
          </h1>
          <p className="mt-1 text-base text-[#64748B]">
            {t('auth.login.subtitle')}
          </p>
        </div>

        <div className="rounded-xl bg-white p-6 sm:p-8 border border-[#E4E7EC]">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <FormLabel variant="auth" htmlFor="email">
                {t('auth.login.emailLabel')}
              </FormLabel>
              <Input
                variant="auth"
                id="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSuspension(null);
                }}
                placeholder={t('auth.login.emailPlaceholder')}
                disabled={loading}
                required
              />
            </div>

            <div>
              <FormLabel variant="auth" htmlFor="password">
                {t('auth.login.passwordLabel')}
              </FormLabel>
              <PasswordInput
                variant="auth"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                visible={showPassword}
                onToggleVisible={() => setShowPassword((prev) => !prev)}
                placeholder={t('auth.login.passwordPlaceholder')}
                showLabel={t('auth.shared.showPassword')}
                hideLabel={t('auth.shared.hidePassword')}
                disabled={loading}
                required
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <label className="flex cursor-pointer items-center gap-2">
                <Checkbox
                  checked={keepSignedIn}
                  onChange={(e) => setKeepSignedIn(e.target.checked)}
                  disabled={loading}
                />
                <span className="text-[14px] text-[#475467]">{t('auth.login.keepSignedIn')}</span>
              </label>
              <Link
                to="/forgot-password"
                state={email ? { email } : undefined}
                className="text-[14px] font-medium text-primary hover:underline"
              >
                {t('auth.login.forgotPassword')}
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-md bg-primary py-3 text-[15px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t('auth.login.submitting')}
                </>
              ) : (
                t('auth.login.submit')
              )}
            </button>
          </form>
        </div>

        <p className="mt-6 flex items-center justify-center gap-1.5 text-[14px] text-[#64748B]">
          <Mail className="h-4 w-4 text-[#98A2B3]" strokeWidth={2.2} aria-hidden="true" />
          {t('auth.login.questions')}
          <Link to={CONTACT_PATH} className="font-medium text-primary hover:underline">
            {t('auth.shared.contactUs')}
          </Link>
        </p>
      </div>
    </section>
  );
};

export default LoginView;
