import { Check, Loader2, Lock, UserRound } from "lucide-react";
import Card from "@/components/ui/Card";
import {
  panelPrimaryBtn,
  panelSecondaryBtn,
} from "@/components/layout/panelPageTheme";
import { FormLabel, Input } from "@/components/form-controls";

/**
 * Account tab: edit the display name; the email is the sign-in, so it is shown but locked.
 * Save stays disabled until the name changes, and Discard puts the saved name back.
 */
const AccountInfoSection = ({
  values,
  onChange,
  onSubmit,
  onReset,
  dirty = false,
  saving = false,
}) => {
  const blank = !String(values.name ?? "").trim();

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-2 border-b border-[#E4E7EC] px-4 py-4 sm:px-6">
        <UserRound className="h-4 w-4 shrink-0 text-primary" aria-hidden />
        <h2 className="text-[16px] font-bold text-deep-blue">Account information</h2>
      </div>

      <form onSubmit={onSubmit}>
        <div className="grid grid-cols-1 gap-5 px-4 py-5 sm:grid-cols-2 sm:px-6">
          <div>
            <FormLabel htmlFor="admin-name">Name</FormLabel>
            <Input
              id="admin-name"
              type="text"
              value={values.name}
              invalid={blank}
              autoComplete="name"
              onChange={(e) => onChange("name", e.target.value)}
            />
            {blank ? (
              <p role="alert" className="mt-1.5 text-[12px] text-red-600">
                Name is required
              </p>
            ) : (
              <p className="mt-1.5 text-[12px] text-[#64748B]">Shown to other members and in messages.</p>
            )}
          </div>
          <div>
            <FormLabel htmlFor="admin-email">Email</FormLabel>
            <div className="relative">
              <Input
                id="admin-email"
                type="email"
                value={values.email}
                readOnly
                className="bg-[#F9FAFB] pr-9 text-[#64748B]"
              />
              <Lock
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A2B3]"
                aria-hidden
              />
            </div>
            <p className="mt-1.5 text-[12px] text-[#64748B]">
              This is how you sign in, so it can&apos;t be changed here.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#E4E7EC] bg-[#F9FAFB] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p
            role="status"
            className={`inline-flex items-center gap-2 text-[13px] font-medium ${
              dirty ? "text-[#B54708]" : "text-[#64748B]"
            }`}
          >
            {dirty ? (
              <>
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#F79009]" aria-hidden />
                You have unsaved changes
              </>
            ) : (
              <>
                <Check className="h-4 w-4 shrink-0 text-[#12B76A]" aria-hidden />
                All changes saved
              </>
            )}
          </p>
          <div className="flex gap-2">
            {dirty && !saving ? (
              <button type="button" onClick={onReset} className={panelSecondaryBtn}>
                Discard
              </button>
            ) : null}
            <button
              type="submit"
              disabled={!dirty || blank || saving}
              className={`${panelPrimaryBtn} gap-2 disabled:cursor-not-allowed disabled:opacity-50`}
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </div>
      </form>
    </Card>
  );
};

export default AccountInfoSection;
