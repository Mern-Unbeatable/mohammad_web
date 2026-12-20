import { Link } from 'react-router';
import { SUBSCRIPTION_PATH } from '../../constant/constants';
import { useT } from '@/i18n';
import { profileRenewLabel } from '../../utils/profileDisplay';

/** Footer action for ended or overdue memberships: opens the membership page. */
const RenewMembershipLink = ({ label }) => {
  const t = useT();
  return (
  <div className="border-t border-[#E4E7EC] px-5 py-4 sm:px-6">
    <Link
      to={SUBSCRIPTION_PATH}
      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#066BB0]"
    >
      {profileRenewLabel(t, label)}
    </Link>
  </div>
  );
};

export default RenewMembershipLink;
