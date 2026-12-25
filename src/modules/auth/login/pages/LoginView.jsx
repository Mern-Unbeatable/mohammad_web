import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useT } from '@/i18n';
import { ArrowRight, Loader2, Lock, Mail } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/shared/hooks/useAuth';
import { MEMBER_SUBSCRIPTION_PATH } from '@/shared/constants/roles';
import { FORGOT_PASSWORD_PATH } from '@/shared/constants/authPaths';
import { getSafeRedirectPath } from '@/shared/router/utils/safeRedirect';
import { CONTACT_PATH } from '@/modules/public/contact';
import SuspensionNotice from '../components/SuspensionNotice';
import AuthBrandPanel from '../../components/AuthBrandPanel';
import AuthBottomLinks from '../../components/AuthBottomLinks';
import logo from '@/assets/logo-02.png';
import { Checkbox, FormLabel, Input, PasswordInput } from '@/components/form-controls';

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
    <section className="flex min-h-screen flex-1">
      <AuthBrandPanel />

      {/* RIGHT — form */}
      <div className="relative flex flex-1 flex-col items-center justify-start overflow-hidden bg-secondary px-4 py-8 sm:px-6 sm:py-12 lg:justify-center lg:px-10">
        <div
          className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-primary/10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-primary/8"
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-xl">
          <div className="mb-5 flex justify-center">
            <img
              src={logo}
              alt="Lab Unity"
              className="h-[72px] w-auto object-contain sm:h-[84px]"
            />
          </div>

          {suspension ? (
            <SuspensionNotice reason={suspension.reason} email={suspension.email} />
          ) : null}

          <div className="mb-6 text-center">
            <h1 className="text-[28px] font-bold tracking-[-0.02em] text-deep-blue sm:text-[32px]">
              {t('auth.login.title')}
            </h1>
            <p className="mt-1.5 text-[14px] text-[#64748B] sm:text-[15px]">
              {t('auth.login.subtitle')}
            </p>
          </div>

          <div className="border border-pink-100 rounded-2xl bg-white/40">
          
          <div className="relative overflow-hidden rounded-xl bg-white p-5 m-2 md:m-3 lg:m-4 sm:p-8">
            <form className="space-y-4 sm:space-y-5" onSubmit={handleSubmit}>
              <div>
                <FormLabel variant="auth" htmlFor="email">
                  {t('auth.login.emailLabel')}
                </FormLabel>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A2B3]"
                    strokeWidth={2.1}
                    aria-hidden="true"
                  />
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
                    className="rounded-lg pl-10"
                  />
                </div>
              </div>

              <div>
                <FormLabel variant="auth" htmlFor="password">
                  {t('auth.login.passwordLabel')}
                </FormLabel>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-[#98A2B3]"
                    strokeWidth={2.1}
                    aria-hidden="true"
                  />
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
                    className="rounded-lg pl-10"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <label className="flex cursor-pointer items-center gap-2">
                  <Checkbox
                    checked={keepSignedIn}
                    onChange={(e) => setKeepSignedIn(e.target.checked)}
                    disabled={loading}
                  />
                  <span className="text-[14px] text-[#475467]">
                    {t('auth.login.keepSignedIn')}
                  </span>
                </label>
                <Link
                  to={FORGOT_PASSWORD_PATH}
                  state={email ? { email } : undefined}
                  className="self-end text-[14px] font-medium text-primary hover:underline sm:self-auto"
                >
                  {t('auth.login.forgotPassword')}
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3 text-[15px] font-semibold text-white shadow-[0_8px_20px_rgba(8,118,196,0.28)] transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t('auth.login.submitting')}
                  </>
                ) : (
                  <>
                    {t('auth.login.submit')}
                    <ArrowRight className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                  </>
                )}
              </button>
            </form>
          </div>
          </div>
          <p className="mt-4 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-center text-[13px] text-[#64748B] sm:mt-5 sm:text-[14px]">
            <Mail className="h-4 w-4 text-[#98A2B3]" strokeWidth={2.2} aria-hidden="true" />
            {t('auth.login.questions')}
            <Link to={CONTACT_PATH} className="font-medium text-primary hover:underline">
              {t('auth.shared.contactUs')}
            </Link>
          </p>
          <AuthBottomLinks mode="login" />
        </div>
      </div>
    </section>
  );
};

export default LoginView;
