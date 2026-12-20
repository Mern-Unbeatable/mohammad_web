import { Link } from "react-router";
import { ShoppingBag } from "lucide-react";
import Card from "@/components/ui/Card";
import { CardSkeleton } from "@/components/loader";
import { SIDEBAR_LIMIT } from "../../constant/constants";
import { knownLabel, useT } from "@/i18n";
import { EmptyRow, SectionTitle } from "./SidebarSection";

const MarketplaceList = ({ items, loading }) => {
  const t = useT();
  return (
  <Card>
    <SectionTitle icon={ShoppingBag}>{t("dash.sidebar.marketplace")}</SectionTitle>
    {loading && !items.length ? (
      <CardSkeleton
        variant="sidebarListing"
        count={SIDEBAR_LIMIT}
        as="ul"
        className="divide-y divide-[#E4E7EC]"
      />
    ) : items.length ? (
      <ul className="divide-y divide-[#E4E7EC]">
        {items.map(({ id, title, condition, location, meta, price, image, to }) => {
          const detail =
            condition || location
              ? [condition && knownLabel(t, "dash.marketplace.conditions", condition), location]
                  .filter(Boolean)
                  .join(" · ")
              : meta;
          return (
          <li key={id}>
            <Link
              to={to}
              className="flex items-start gap-3 px-4 py-2 transition-colors hover:bg-[#F9FAFB]"
            >
              {image ? (
                <img
                  src={image}
                  alt=""
                  className="mt-0.5 h-10 w-10 shrink-0 rounded-lg border border-[#E4E7EC] bg-white object-cover"
                />
              ) : (
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] text-[#98A2B3]">
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                </span>
              )}
              <div className="min-w-0 flex-1 overflow-hidden">
                <div className="flex min-w-0 items-start gap-2">
                  <p
                    className="min-w-0 flex-1 truncate text-[13px] text-deep-blue hover:text-primary"
                    title={title}
                  >
                    {title}
                  </p>
                  <p className="shrink-0 whitespace-nowrap text-[13px] font-bold text-primary">
                    {price}
                  </p>
                </div>
                <p className="mt-0.5 truncate text-[12px] text-[#64748B]" title={detail}>
                  {detail}
                </p>
              </div>
            </Link>
          </li>
          );
        })}
      </ul>
    ) : (
      <EmptyRow message={t("dash.sidebar.noListings")} />
    )}
  </Card>
  );
};

export default MarketplaceList;
