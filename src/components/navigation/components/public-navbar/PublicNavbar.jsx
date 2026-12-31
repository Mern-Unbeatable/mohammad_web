import { useMemo } from 'react';
import { useLocation } from 'react-router';
import PublicLink from '@/seo/PublicLink';
import { localizeTo } from '@/seo/paths';
import { Menu, X } from 'lucide-react';
import logo from '@/assets/logo-02.png';
import Container from '@/components/ui/Container';
import OptimizedImage from '@/components/ui/OptimizedImage';
import { useT } from '@/i18n';
import { useAuth } from '@/modules/auth';
import PublicAuthActions from './PublicAuthActions';
import PublicMobileMenu from './PublicMobileMenu';
import { usePublicNavbar } from '../../hooks/usePublicNavbar';
import { PUBLIC_NAV_LINKS } from '@/components/navigation/constant/constants';

/** Marketing-site navbar (home, legal pages): logo, section links, auth actions, mobile menu. */
const PublicNavbar = () => {
  const { menuOpen, closeMenu, toggleMenu, handleSectionNav, handleLogoClick, activeSection } =
    usePublicNavbar();
  const location = useLocation();
  const t = useT();
  const { isAuthenticated } = useAuth();
  const navLinks = useMemo(
    () =>
      PUBLIC_NAV_LINKS.filter((link) => !(link.guestOnly && isAuthenticated)),
    [isAuthenticated],
  );

  return (
    <>
      <nav className="relative z-[70] w-full border-b border-white/40 bg-white/70 backdrop-blur-md">
        <Container className="flex h-[56px] items-center justify-between lg:h-[76px] xl:h-[84px]">
          <div className="flex h-full items-center gap-10 lg:gap-8 xl:gap-14">
            <PublicLink to="/" className="shrink-0" onClick={handleLogoClick}>
              <OptimizedImage
                src={logo}
                alt="Lab Unity"
                width={1024}
                height={979}
                priority
                className="h-[38px] w-auto object-contain lg:h-[42px] xl:h-[48px]"
              />
            </PublicLink>

            <ul className="hidden h-full items-center gap-8 lg:flex lg:gap-6 xl:gap-10">
              {navLinks.map((link) => {
                if (link.to) {
                  const active =
                    location.pathname === link.to ||
                    location.pathname.startsWith(`${link.to}/`) ||
                    location.pathname.endsWith(link.to);
                  return (
                    <li key={link.labelKey} className="h-full">
                      <PublicLink
                        to={link.to}
                        aria-current={active ? 'page' : undefined}
                        className={`relative flex h-full items-center text-[15px] leading-none transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:transition-colors xl:text-[16px] ${
                          active
                            ? 'font-medium text-primary after:bg-primary'
                            : 'font-normal text-[#6B7280] after:bg-transparent hover:text-primary'
                        }`}
                      >
                        {t(link.labelKey)}
                      </PublicLink>
                    </li>
                  );
                }

                const active = activeSection === link.sectionId;
                return (
                  <li key={link.labelKey} className="h-full">
                    <a
                      href={localizeTo(location.pathname, `/#${link.sectionId}`)}
                      onClick={handleSectionNav(link.sectionId)}
                      aria-current={active ? 'location' : undefined}
                      className={`relative flex h-full items-center text-[15px] leading-none transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:transition-colors xl:text-[16px] ${
                        active
                          ? 'font-medium text-primary after:bg-primary'
                          : 'font-normal text-[#6B7280] after:bg-transparent hover:text-primary'
                      }`}
                    >
                      {t(link.labelKey)}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <PublicAuthActions
            onNavigate={closeMenu}
            className="hidden items-center gap-3 lg:flex"
          />

          <button
            type="button"
            aria-label={menuOpen ? t('common.nav.closeMenu') : t('common.nav.openMenu')}
            aria-expanded={menuOpen}
            onClick={toggleMenu}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-deep-blue transition-colors lg:hidden"
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </Container>
      </nav>

      <PublicMobileMenu
        open={menuOpen}
        onClose={closeMenu}
        onSectionNav={handleSectionNav}
        activeSection={activeSection}
        links={navLinks}
      />
    </>
  );
};

export default PublicNavbar;
