import { Ban, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import Card from "@/components/ui/Card";
import { accountRows, accountStatus, statusText } from "../../utils/userDetail";
import { ACCOUNT_STATUS_CLASS, API_STATUS } from "../../constant/constants";

const hasWarnings = (label, value) => label === "Warnings" && Number(value) > 0;

/** Admin-only card: status pill, account facts in a grid and a Suspend / Activate button. */
const AccountDetailsCard = ({ user, updating, onSuspend, onActivate }) => {
  const status = accountStatus(user);
  const isActive = status === API_STATUS.ACTIVE;

  return (
    <Card>
      <div className="flex items-start gap-3 border-b border-[#E4E7EC] px-5 py-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
          <ShieldCheck className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[15px] font-bold text-deep-blue">Account details</h2>
          <p className="text-[12px] text-[#64748B]">Visible to admins only</p>
        </div>
        <span
          className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
            ACCOUNT_STATUS_CLASS[status] || ACCOUNT_STATUS_CLASS.ACTIVE
          }`}
        >
          {statusText(status)}
        </span>
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-4 px-5 py-4">
        {accountRows(user).map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#98A2B3]">
              {label}
            </dt>
            <dd
              className={`mt-0.5 truncate text-[13px] font-semibold ${
                hasWarnings(label, value) ? "text-[#B54708]" : "text-deep-blue"
              }`}
              title={value}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="border-t border-[#E4E7EC] bg-[#F9FAFB] px-5 py-4">
        {isActive ? (
          <button
            type="button"
            onClick={onSuspend}
            disabled={updating}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#D92D20] px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#B42318] disabled:cursor-wait disabled:opacity-60"
          >
            {updating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Ban className="h-4 w-4" />}
            Suspend user
          </button>
        ) : (
          <button
            type="button"
            onClick={onActivate}
            disabled={updating}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#079455] px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#067647] disabled:cursor-wait disabled:opacity-60"
          >
            {updating ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            Activate user
          </button>
        )}
        <p className="mt-2 text-center text-[11px] text-[#64748B]">
          {isActive ? "You will be asked for a reason." : "The account becomes active again."}
        </p>
      </div>
    </Card>
  );
};

export default AccountDetailsCard;
