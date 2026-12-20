import {
  CalendarClock,
  CalendarDays,
  Eye,
  MousePointerClick,
  Timer,
  Wallet,
} from "lucide-react";
import Card from "@/components/ui/Card";
import { knownLabel, useLocale, useT } from "@/i18n";
import { formatDate } from "@/shared/utils/dates/date";
import { STATUS_PILL } from "../../constant/constants";
import ErrorBanner from "../common/ErrorBanner";
import AdManageActions from "./AdManageActions";

const MetaRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-center justify-between gap-3 text-[13px]">
    <span className="inline-flex items-center gap-2 text-[#64748B]">
      <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
      {label}
    </span>
    <span className="font-semibold text-deep-blue">{value}</span>
  </div>
);

const priceLabel = (t, price) => {
  if (price === "Contact for pricing") return t("supplier.ads.contactForPricing");
  const unit = /^(.+) \/ unit$/.exec(price || "");
  return unit ? t("supplier.ads.perUnit", { price: unit[1] }) : price;
};

/** Right-rail supplier controls: status, metrics, dates, and manage actions. */
const displayDate = (raw, fallback, dateLocale) =>
  raw ? formatDate(raw, { format: "short", locale: dateLocale, fallback }) : fallback;

const AdStatusSidebar = ({ ad, busy, onAction }) => {
  const t = useT();
  const { dateLocale } = useLocale();
  return (
    <aside className="space-y-4 lg:sticky lg:top-8 lg:self-start">
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-[#E4E7EC] px-5 py-4">
          <p className="text-[13px] font-semibold text-[#64748B]">{t("supplier.ads.status")}</p>
          <span
            className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
              STATUS_PILL[ad.status] || STATUS_PILL.Expired
            }`}
          >
            {knownLabel(t, "supplier.ads.statuses", ad.status)}
          </span>
        </div>

        <div className="space-y-3 px-5 py-4">
          <MetaRow
            icon={Eye}
            label={t("supplier.ads.views")}
            value={Number(ad.views || 0).toLocaleString("en-US")}
          />
          <MetaRow
            icon={MousePointerClick}
            label={t("supplier.ads.clicks")}
            value={Number(ad.clicks || 0).toLocaleString("en-US")}
          />
          <MetaRow
            icon={Timer}
            label={t("supplier.ads.duration")}
            value={ad.durationDays ? t("supplier.ads.daysLower", { count: ad.durationDays }) : "—"}
          />
          <MetaRow
            icon={CalendarDays}
            label={t("supplier.ads.start")}
            value={displayDate(ad.raw?.startDate || ad.raw?.uploadDate, ad.startDate, dateLocale)}
          />
          <MetaRow
            icon={CalendarClock}
            label={t("supplier.ads.expiry")}
            value={displayDate(ad.raw?.expiryDate, ad.expiryDate, dateLocale)}
          />
          <MetaRow icon={Wallet} label={t("supplier.ads.price")} value={priceLabel(t, ad.price)} />
        </div>

        {ad.rejectionReason ? (
          <div className="border-t border-[#E4E7EC] px-5 py-4">
            <ErrorBanner>
              {t("supplier.ads.rejectionReason", { reason: ad.rejectionReason })}
            </ErrorBanner>
          </div>
        ) : null}

        <AdManageActions status={ad.status} busy={busy} onAction={onAction} />
      </Card>
    </aside>
  );
};

export default AdStatusSidebar;
