import { BadgeCheck, Mail, MapPin } from "lucide-react";
import { useLocale, useT } from "@/i18n";
import { COMPANY, COMPANY_ADDRESS_BY_LOCALE } from "@/modules/public/legal/content/company";

const rowClass = "flex items-start gap-2.5 text-[13.5px] leading-snug text-slate-600 sm:text-[14px]";
const iconClass = "mt-0.5 h-4 w-4 shrink-0 text-primary";

const FooterCompany = () => {
  const t = useT();
  const { locale } = useLocale();
  const address = COMPANY_ADDRESS_BY_LOCALE[locale] ?? COMPANY.address;

  return (
    <address className="min-w-0 not-italic">
      <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-slate-400 sm:text-[12px]">
        {t("common.footer.companyTitle")}
      </p>
      <ul className="mt-2 space-y-3 sm:mt-5 sm:space-y-3.5">
        <li className={rowClass}>
          <MapPin className={iconClass} strokeWidth={2.25} aria-hidden="true" />
          <span>{address}</span>
        </li>
        <li className={rowClass}>
          <BadgeCheck className={iconClass} strokeWidth={2.25} aria-hidden="true" />
          <span>{t("common.footer.vatLine", { vat: COMPANY.vat })}</span>
        </li>
        <li className={rowClass}>
          <Mail className={iconClass} strokeWidth={2.25} aria-hidden="true" />
          <a
            href={`mailto:${COMPANY.email}`}
            className="font-medium text-slate-700 underline-offset-4 hover:text-primary hover:underline"
          >
            {COMPANY.email}
          </a>
        </li>
      </ul>
    </address>
  );
};

export default FooterCompany;
