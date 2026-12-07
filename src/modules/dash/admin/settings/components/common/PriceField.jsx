import { Input } from "@/components/form-controls";

/** Decimal text input with a € prefix; `invalid` marks an entry that is not a price. */
const PriceField = ({ id, label, value, onChange, invalid = false }) => (
  <div className="min-w-0">
    <label htmlFor={id} className="sr-only">
      {label}
    </label>
    <div className="relative">
      <span
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[14px] font-semibold text-[#64748B]"
        aria-hidden
      >
        €
      </span>
      <Input
        variant="settings"
        id={id}
        type="text"
        inputMode="decimal"
        value={value}
        invalid={invalid}
        onChange={(event) => onChange(event.target.value)}
        className="pl-8 font-semibold"
      />
    </div>
  </div>
);

export default PriceField;
