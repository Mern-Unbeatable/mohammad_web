import { CalendarDays, Megaphone } from "lucide-react";
import Card from "@/components/ui/Card";
import SectionHeader from "../common/SectionHeader";
import PriceField from "../common/PriceField";
import SaveBar from "../common/SaveBar";
import { parsePrice } from "../../utils/settingsForm";

/** One row per sponsored tier: the duration it covers and its price. One Save sends every tier. */
const SponsoredSection = ({ sponsored }) => (
  <Card className="overflow-hidden">
    <SectionHeader
      icon={Megaphone}
      iconClass="bg-[#FEF3E8] text-[#E67E22]"
      title="Sponsored post pricing"
      subtitle="What members pay to promote a post, by how long it runs."
    />

    {sponsored.tiers.length === 0 ? (
      <p className="px-4 py-10 text-center text-[14px] text-[#64748B]">
        No sponsored tiers are configured yet.
      </p>
    ) : (
      <ul className="divide-y divide-[#F2F4F7]">
        {sponsored.tiers.map((tier) => {
          const invalid = parsePrice(tier.price) === null;
          return (
            <li
              key={tier.id}
              className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                  <CalendarDays className="h-4 w-4" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold text-deep-blue">{tier.label}</p>
                  <p className="text-[12px] text-[#64748B]">Price for one sponsored post</p>
                </div>
              </div>

              <div className="w-full sm:w-44">
                <PriceField
                  id={`price-${tier.id}`}
                  label={`Price for ${tier.label}`}
                  value={tier.price}
                  invalid={invalid}
                  onChange={(price) => sponsored.setTierPrice(tier.id, price)}
                />
                {invalid ? (
                  <p role="alert" className="mt-1 text-[12px] text-[#D92D20]">
                    Enter a price like 4.99
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    )}

    <SaveBar
      dirty={sponsored.dirty}
      saving={sponsored.saving}
      onSave={sponsored.save}
      onReset={sponsored.reset}
      saveText="Save prices"
    />
  </Card>
);

export default SponsoredSection;
