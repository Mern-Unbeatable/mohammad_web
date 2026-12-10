import { Check, Circle, Loader2, ShieldCheck } from "lucide-react";
import Card from "@/components/ui/Card";
import { FormLabel, PasswordInput } from "@/components/form-controls";

const FIELDS = [
  { key: "current", id: "settings-current-password", label: "Current password", autoComplete: "current-password" },
  { key: "next", id: "settings-new-password", label: "New password", autoComplete: "new-password" },
  { key: "confirm", id: "settings-confirm-password", label: "Confirm new password", autoComplete: "new-password" },
];

/** Live checklist of what the new password still needs. */
const PasswordChecklist = ({ checks }) => (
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

/** Security tab: change the sign-in password. */
const PasswordSection = ({ password }) => {
  const { values, change, submit, saving, checks, mismatch } = password;

  return (
    <Card>
      <div className="flex items-center gap-2 border-b border-[#E4E7EC] px-5 py-4 sm:px-6">
        <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden />
        <h2 className="text-[16px] font-bold text-deep-blue">Change password</h2>
      </div>

      <form onSubmit={submit} className="grid grid-cols-1 gap-4 px-5 py-5 sm:px-6">
        {FIELDS.map(({ key, id, label, autoComplete }) => (
          <div key={key} className="max-w-md">
            <FormLabel htmlFor={id}>{label}</FormLabel>
            <PasswordInput
              id={id}
              value={values[key]}
              autoComplete={autoComplete}
              disabled={saving}
              onChange={(event) => change(key, event.target.value)}
            />
            {key === "confirm" && mismatch ? (
              <p className="mt-1.5 text-[12px] text-red-600" role="alert">
                Passwords do not match
              </p>
            ) : null}
          </div>
        ))}

        <PasswordChecklist checks={checks} />

        <div>
          <button
            type="submit"
            disabled={saving}
            aria-busy={saving || undefined}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#066BB0] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
            {saving ? "Updating…" : "Update password"}
          </button>
        </div>
      </form>
    </Card>
  );
};

export default PasswordSection;
