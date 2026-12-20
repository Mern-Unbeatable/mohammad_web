import { LayoutGrid, List } from "lucide-react";
import { useT } from "@/i18n";
import { VIEW_MODE } from "../../constant/constants";

const OPTIONS = [
  { value: VIEW_MODE.LIST, labelKey: "dash.recruitment.listView", Icon: List },
  { value: VIEW_MODE.GRID, labelKey: "dash.recruitment.gridView", Icon: LayoutGrid },
];

const ViewModeToggle = ({ value, onChange, className = "" }) => {
  const t = useT();
  return (
  <div
    role="radiogroup"
    aria-label={t("dash.recruitment.layout")}
    className={`hidden shrink-0 items-center gap-1 rounded-lg border border-[#E4E7EC] bg-white p-1 sm:inline-flex ${className}`}
  >
    {OPTIONS.map((option) => {
      const active = value === option.value;
      const label = t(option.labelKey);
      return (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={active}
          aria-label={label}
          title={label}
          onClick={() => onChange(option.value)}
          className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
            active
              ? "bg-primary text-white"
              : "text-[#64748B] hover:bg-[#F2F4F7] hover:text-deep-blue"
          }`}
        >
          <option.Icon className="h-4 w-4" />
        </button>
      );
    })}
  </div>
  );
};

export default ViewModeToggle;
