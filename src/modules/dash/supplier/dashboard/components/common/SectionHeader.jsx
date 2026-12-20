import { Link } from "react-router";
import { panelPageTheme } from "@/components/layout/panelPageTheme";
import { useT } from "@/i18n";

/** Card title, subtitle and a "View All" link to the full page. */
const SectionHeader = ({ title, subtitle, viewAllTo, className = "" }) => {
  const t = useT();
  return (
    <div
      className={`flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between ${className}`}
    >
      <div>
        <h2 className={panelPageTheme.cardTitle}>{title}</h2>
        <p className={panelPageTheme.cardSubtitle}>{subtitle}</p>
      </div>
      <Link
        to={viewAllTo}
        className="text-[13px] font-semibold text-primary hover:underline sm:text-[14px]"
      >
        {t("supplier.dashboard.viewAll")}
      </Link>
    </div>
  );
};

export default SectionHeader;
