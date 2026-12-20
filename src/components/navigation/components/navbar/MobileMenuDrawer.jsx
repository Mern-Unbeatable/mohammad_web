import { Loader2, LogOut, Settings, UserRound } from "lucide-react";
import { Link } from "react-router";
import Avatar from "@/components/ui/Avatar";
import CountBadge from "@/components/ui/CountBadge";
import {
  AVATAR_ACCENT_CLASS,
  NAV_ITEMS,
  PROFILE_PATH,
  SETTINGS_PATH,
} from "../../constant/constants";
import { isNavItemActive } from "@/shared/utils/nav/navActive";
import {
  navItemsForMembership,
  profileSubtitle,
} from "@/shared/utils/nav/membership";
import { useSubscriptionAccess } from "@/shared/hooks/useSubscriptionAccess";
import { useT } from "@/i18n";
import LanguageSelector from "@/components/i18n/LanguageSelector";
import TrialCard from "../left-sidebar/TrialCard";

/** Mobile slide-in menu; mount only while open so closed layers never cover the header. */
const MobileMenuDrawer = ({
  profileUser,
  pathname,
  badgeFor,
  badgeLabelFor,
  onClose,
  onLogout,
  loggingOut,
}) => {
  const t = useT();
  const { isLocked } = useSubscriptionAccess();
  const navItems = navItemsForMembership(NAV_ITEMS, { isLocked });
  const profileActive =
    pathname === PROFILE_PATH || pathname?.startsWith(`${PROFILE_PATH}/`);
  const settingsActive =
    pathname === SETTINGS_PATH || pathname?.startsWith(`${SETTINGS_PATH}/`);

  return (
    <>
      <div
        aria-hidden="false"
        onClick={onClose}
        className="fixed inset-0 z-[60] bg-[#0A1A44]/50 motion-safe:animate-fade-in xl:hidden"
      />

      <div className="fixed bottom-0 right-0 top-(--dashboard-header-h) z-[65] flex w-[min(20rem,85vw)] flex-col border-l border-[#E4E7EC] bg-white shadow-xl motion-safe:animate-drawer-in-right xl:hidden">
        <Link
          to={PROFILE_PATH}
          onClick={onClose}
          className="flex shrink-0 items-center gap-3 border-b border-[#E4E7EC] px-4 py-4 motion-safe:animate-menu-item-in"
        >
          <Avatar
            src={profileUser?.avatar}
            alt={profileUser?.name || t("dash.common.member")}
            initials={profileUser?.initials || "MB"}
            size="md"
            className={AVATAR_ACCENT_CLASS}
          />
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold text-deep-blue">
              {profileUser?.name || t("dash.common.member")}
            </p>
            <p className="truncate text-[12px] text-[#64748B]">
              {profileSubtitle(profileUser)}
            </p>
          </div>
        </Link>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">
          <div className="mb-4 empty:hidden motion-safe:animate-menu-item-in">
            <TrialCard user={profileUser} onNavigate={onClose} />
          </div>

          <ul className="space-y-1">
            {navItems.map((item, index) => {
              const { id, label, to } = item;
              const active = isNavItemActive(item, pathname);
              return (
                <li
                  key={id}
                  className="motion-safe:animate-menu-item-in"
                  style={{ animationDelay: `${60 + index * 30}ms` }}
                >
                  <Link
                    to={to}
                    onClick={onClose}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-[13px] font-medium transition-colors ${
                      active
                        ? "bg-secondary text-primary"
                        : "text-[#475467] hover:bg-[#F9FAFB]"
                    }`}
                  >
                    <item.icon className="h-5 w-5 shrink-0" />
                    {t(`dash.nav.${id}`)}
                    <CountBadge
                      count={badgeFor(id)}
                      label={badgeLabelFor(id)}
                      className="ml-auto"
                    />
                  </Link>
                </li>
              );
            })}
            <li
              className="motion-safe:animate-menu-item-in"
              style={{ animationDelay: `${60 + navItems.length * 30}ms` }}
            >
              <Link
                to={PROFILE_PATH}
                onClick={onClose}
                aria-current={profileActive ? "page" : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-[13px] font-medium transition-colors ${
                  profileActive
                    ? "bg-secondary text-primary"
                    : "text-[#475467] hover:bg-[#F9FAFB]"
                }`}
              >
                <UserRound className="h-5 w-5 shrink-0" />
                {t("dash.nav.myProfile")}
              </Link>
            </li>
            <li
              className="motion-safe:animate-menu-item-in"
              style={{ animationDelay: `${60 + (navItems.length + 1) * 30}ms` }}
            >
              <Link
                to={SETTINGS_PATH}
                onClick={onClose}
                aria-current={settingsActive ? "page" : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-[13px] font-medium transition-colors ${
                  settingsActive
                    ? "bg-secondary text-primary"
                    : "text-[#475467] hover:bg-[#F9FAFB]"
                }`}
              >
                <Settings className="h-5 w-5 shrink-0" />
                {t("dash.nav.settings")}
              </Link>
            </li>
          </ul>
        </div>

        <div className="shrink-0 border-t border-[#E4E7EC] px-4 py-3">
          <LanguageSelector variant="pill" className="w-full [&_select]:w-full" />
        </div>

        <div
          className="shrink-0 border-t border-[#E4E7EC] px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] motion-safe:animate-menu-item-in"
          style={{ animationDelay: `${60 + (navItems.length + 2) * 30}ms` }}
        >
          <button
            type="button"
            onClick={onLogout}
            disabled={loggingOut}
            aria-busy={loggingOut}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left bg-[#FEF2F2] text-[13px] font-semibold text-[#DC2626] transition-colors hover:bg-[#FEE2E2] active:bg-[#FECACA] disabled:cursor-wait disabled:opacity-70"
          >
            {loggingOut ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <LogOut className="h-5 w-5" />
            )}
            {loggingOut ? t("common.nav.loggingOut") : t("common.nav.logout")}
          </button>
        </div>
      </div>
    </>
  );
};

export default MobileMenuDrawer;
