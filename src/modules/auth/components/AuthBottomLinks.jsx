import { Link } from 'react-router';
import { Home } from 'lucide-react';
import { useT } from '@/i18n';
import PublicLink from '@/seo/PublicLink';
import { LOGIN_PATH, REGISTER_PATH } from '@/shared/constants/authPaths';

/** Switch between login and register, plus a home button under the auth forms. */
const AuthBottomLinks = ({ mode }) => {
  const t = useT();
  const isLogin = mode === 'login';

  return (
    <div className="mt-2 md:mt-4 flex flex-col items-center gap-3">
      <p className="text-center text-[13px] text-[#64748B] sm:text-[14px]">
        {isLogin ? t('auth.layout.newHere') : t('auth.layout.haveAccount')}{' '}
        <Link
          to={isLogin ? REGISTER_PATH : LOGIN_PATH}
          className="font-medium text-primary hover:underline"
        >
          {isLogin ? t('auth.layout.join') : t('auth.layout.signIn')}
        </Link>
      </p>
      <PublicLink
        to="/"
        className="inline-flex items-center gap-2 rounded-lg border border-[#EAECF0] bg-secondary px-4 py-2 text-[13px] font-semibold text-deep-blue transition-colors hover:bg-white"
      >
        <Home className="h-4 w-4" strokeWidth={2.1} aria-hidden="true" />
        {t('auth.layout.home')}
      </PublicLink>
    </div>
  );
};

export default AuthBottomLinks;
