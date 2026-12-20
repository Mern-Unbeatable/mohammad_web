import { Fragment } from 'react';
import { Link } from 'react-router';
import logo from '@/assets/logo.png';
import Container from '@/components/ui/Container';
import LanguageSelector from '@/components/i18n/LanguageSelector';
import { useT } from '@/i18n';
import { AUTH_FOOTER_LINKS } from './constants';

const linkClass =
  'rounded-sm text-[13px] font-medium text-[#475467] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 lg:text-[14px]';

/** Compact footer for authenticated dashboard shells (UserLayout). */
const AuthFooter = () => {
  const t = useT();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto w-full border-t border-[#E4E7EC] bg-[#F7F8FA]">
      <Container className="flex flex-col items-center justify-between gap-4 py-6 sm:flex-row lg:py-7">
        <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-4">
          <Link to="/" aria-label={t('dash.footer.home')} className="shrink-0">
            <img
              src={logo}
              alt="Lab Unity"
              className="h-8 w-auto object-contain mix-blend-multiply"
            />
          </Link>
          <p className="text-center text-[13px] text-[#667085] sm:border-l sm:border-[#E4E7EC] sm:pl-4 lg:text-[14px]">
            {t('common.footer.copyright', { year: currentYear })}
          </p>
        </div>

        <nav aria-label={t('dash.footer.nav')} className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
          {AUTH_FOOTER_LINKS.map(({ to, labelKey }, index) => (
            <Fragment key={to}>
              {index > 0 && <span aria-hidden="true" className="h-4 w-px bg-[#D0D5DD]" />}
              <Link to={to} className={linkClass}>
                {t(labelKey)}
              </Link>
            </Fragment>
          ))}
          <LanguageSelector variant="pill" className="ml-2" />
        </nav>
      </Container>
    </footer>
  );
};

export default AuthFooter;
