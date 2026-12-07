import { Check, Circle, Loader2, ShieldCheck } from "lucide-react";
import Card from "@/components/ui/Card";
import { panelPrimaryBtn } from "@/components/layout/panelPageTheme";
import { FormLabel, PasswordInput } from "@/components/form-controls";

const PASSWORD_FIELDS = [
  { key: "current", id: "current-password", label: "Current password", autoComplete: "current-password" },
  { key: "next", id: "new-password", label: "New password", autoComplete: "new-password" },
  { key: "confirm", id: "confirm-password", label: "Confirm new password", autoComplete: "new-password" },
];

/** Live checklist of what the new password still needs. */
const Checklist = ({ checks }) => (
  <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2" aria-label="Password requirements">
    {checks.map(({ id, label, met }) => (
      <li
        key={id}
        data-met={met}
        className={`flex items-center gap-2 text-[12px] ${met ? "text-green-primary" : "text-[#64748B]"}`}
      >
        {met ? (
          <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={3} aria-hidden />
        ) : (
          <Circle className="h-3.5 w-3.5 shrink-0" aria-hidden />
        )}
        {label}
      </li>
    ))}
  </ul>
);

/** Security tab: current / new / confirm password, with the requirements ticking off as you type. */
const PasswordSection = ({ values, onChange, onSubmit, checks = [], mismatch = false, saving = false }) => (
  <Card className="overflow-hidden">
    <div className="flex items-center gap-2 border-b border-[#E4E7EC] px-4 py-4 sm:px-6">
      <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden />
      <h2 className="text-[16px] font-bold text-deep-blue">Change password</h2>
    </div>

    <form onSubmit={onSubmit} className="grid grid-cols-1 gap-4 px-4 py-5 sm:px-6">
      {PASSWORD_FIELDS.map(({ key, id, label, autoComplete }) => (
        <div key={key} className="max-w-md">
          <FormLabel htmlFor={id}>{label}</FormLabel>
          <PasswordInput
            id={id}
            value={values[key]}
            autoComplete={autoComplete}
            disabled={saving}
            onChange={(e) => onChange(key, e.target.value)}
          />
          {key === "confirm" && mismatch ? (
            <p className="mt-1.5 text-[12px] text-red-600" role="alert">
              Passwords do not match
            </p>
          ) : null}
        </div>
      ))}

      {checks.length ? <Checklist checks={checks} /> : null}

      <div>
        <button
          type="submit"
          disabled={saving}
          aria-busy={saving || undefined}
          className={`${panelPrimaryBtn} gap-2 disabled:cursor-not-allowed disabled:opacity-60`}
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
          {saving ? "Updating…" : "Update password"}
        </button>
      </div>
    </form>
  </Card>
);

export default PasswordSection;
