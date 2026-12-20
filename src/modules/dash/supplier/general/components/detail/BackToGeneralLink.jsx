import BackLink from "@/components/layout/BackLink";
import { useT } from "@/i18n";
import { GENERAL_PATH } from "../../constant/constants";

const BackToGeneralLink = () => {
  const t = useT();
  return (
    <BackLink to={GENERAL_PATH} className="mb-5">
      {t("supplier.general.back")}
    </BackLink>
  );
};

export default BackToGeneralLink;
