import { panelPageTheme } from "@/components/layout/panelPageTheme";

/** Card header with a tinted icon tile, title and subtitle, and an optional `aside` on the right. */
const SectionHeader = ({ icon, iconClass, title, subtitle, aside = null }) => {
  const Icon = icon;
  return (
    <div className="flex items-start gap-3 border-b border-[#E4E7EC] px-4 py-3.5 sm:px-5">
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconClass}`}>
        <Icon className="h-5 w-5" aria-hidden />
      </div>
      <div className="min-w-0 flex-1">
        <h2 className={panelPageTheme.cardTitle}>{title}</h2>
        <p className={panelPageTheme.cardSubtitle}>{subtitle}</p>
      </div>
      {aside ? <div className="shrink-0">{aside}</div> : null}
    </div>
  );
};

export default SectionHeader;
