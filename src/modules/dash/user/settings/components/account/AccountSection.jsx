import { Link } from "react-router";
import { UserRound } from "lucide-react";
import Card from "@/components/ui/Card";
import { EDIT_PROFILE_PATH } from "../../constant/constants";
import { accountRows } from "../../utils/account";

/** Account tab: the details the member signed up with, read-only, with a link to edit them. */
const AccountSection = ({ user }) => (
  <Card>
    <div className="flex items-center justify-between gap-3 border-b border-[#E4E7EC] px-5 py-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <UserRound className="h-4 w-4 shrink-0 text-primary" aria-hidden />
        <h2 className="text-[16px] font-bold text-deep-blue">Account details</h2>
      </div>
      <Link
        to={EDIT_PROFILE_PATH}
        className="inline-flex shrink-0 rounded-lg border border-primary px-3.5 py-2 text-[13px] font-semibold text-primary transition-colors hover:bg-secondary"
      >
        Edit profile
      </Link>
    </div>

    <dl className="divide-y divide-[#E4E7EC]">
      {accountRows(user).map((row) => (
        <div key={row.id} className="flex items-start justify-between gap-6 px-5 py-3.5 sm:px-6">
          <dt className="flex shrink-0 items-center gap-2.5 text-[13px] text-[#64748B]">
            <row.icon className="h-4 w-4 shrink-0 text-primary" aria-hidden />
            {row.label}
          </dt>
          <dd className="min-w-0 break-words text-right text-[13px] font-semibold text-deep-blue">
            {row.value}
          </dd>
        </div>
      ))}
    </dl>

    <p className="border-t border-[#E4E7EC] bg-[#F9FAFB] px-5 py-3 text-[12px] text-[#64748B] sm:px-6">
      Your email is your sign-in and cannot be changed here. To update your name, company, photo
      or contact details, use Edit profile.
    </p>
  </Card>
);

export default AccountSection;
