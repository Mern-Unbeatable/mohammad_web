import { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import logo from '@/assets/logo.png';
import Container from '@/components/ui/Container';
import LanguageSelector from '@/components/i18n/LanguageSelector';
import { useDocumentLang, useT } from '@/i18n';
import { LOGIN_PATH, REGISTER_PATH } from '@/shared/constants/authPaths';

const AuthLayout = () => {
  const t = useT();
  useDocumentLang();
  useEffect(() => {
    let element = document.head.querySelector('meta[name="robots"]');
    if (!element) {
      element = document.createElement('meta');
      element.setAttribute('name', 'robots');
      document.head.appendChild(element);
    }
    element.setAttribute('content', 'noindex, nofollow');
  }, []);
  const { pathname } = useLocation();
  const isLogin = pathname === LOGIN_PATH;

  return (
    <div className="flex min-h-dvh flex-col bg-[#F7F8FA]">
      {/* <header className="sticky top-0 z-[70] shrink-0 border-b border-[#ECEEF2] bg-white">
        <Container className="flex h-[56px] sm:h-[72px] md:h-[80px] items-center justify-between">
          <Link to="/" className="shrink-0">
            <img
              src={logo}
              alt="Lab Unity"
              className="h-[38px] w-auto object-contain lg:h-[42px]"
            />
          </Link>

          <div className="flex items-center gap-3 sm:gap-4">
          <p className="text-[13px] text-[#64748B] sm:text-[14px]">
            {isLogin ? (
              <>
                {t('auth.layout.newHere')}{' '}
                <Link to={REGISTER_PATH} className="font-medium text-primary hover:underline">
                  {t('auth.layout.join')}
                </Link>
              </>
            ) : (
              <>
                {t('auth.layout.haveAccount')}{' '}
                <Link to={LOGIN_PATH} className="font-medium text-primary hover:underline">
                  {t('auth.layout.signIn')}
                </Link>
              </>
            )}
          </p>
          </div>
        </Container>
      </header> */}

      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
    </div>
  );
};

export default AuthLayout;
