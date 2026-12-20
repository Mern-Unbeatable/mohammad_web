import { Link } from "react-router";
import { useT } from "@/i18n";
import { SUBSCRIPTION_PATH } from "../../constant/constants";

/** "Want full access?" link under the profile for inactive accounts. */
const MembershipPrompt = () => {
  const t = useT();
  return (
  <p className="mt-6 text-center text-[13px] text-[#64748B]">
    {t("dash.profile.wantAccess")}{" "}
    <Link to={SUBSCRIPTION_PATH} className="font-semibold text-primary hover:underline">
      {t("dash.profile.viewPlans")}
    </Link>
  </p>
  );
};

export default MembershipPrompt;
