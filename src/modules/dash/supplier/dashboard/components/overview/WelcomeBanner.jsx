import { Pencil } from "lucide-react";
import { panelPrimaryBtn } from "@/components/layout/panelPageTheme";
import { useT } from "@/i18n";
import { FALLBACK_NAME } from "../../constant/constants";

const WelcomeBanner = ({ name, onCreateAd }) => {
  const t = useT();
  const displayName = !name || name === FALLBACK_NAME ? t("supplier.dashboard.fallbackName") : name;

  return (
    <div className="rounded-xl bg-deep-blue p-5 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[24px] font-bold leading-tight text-white sm:text-[28px] lg:text-[32px]">
            {t("supplier.dashboard.welcome", { name: displayName })}
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-white/70 sm:text-[15px] lg:text-[16px]">
            {t("supplier.dashboard.subtitle")}
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateAd}
          className={`${panelPrimaryBtn} w-full shrink-0 gap-2 sm:w-auto`}
        >
          <Pencil className="h-4 w-4" />
          {t("supplier.dashboard.createAd")}
        </button>
      </div>
    </div>
  );
};

export default WelcomeBanner;
