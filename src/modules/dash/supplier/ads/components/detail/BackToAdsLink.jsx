import BackLink from "@/components/layout/BackLink";
import { useT } from "@/i18n";
import { ADS_PATH } from "../../constant/constants";

const BackToAdsLink = () => {
  const t = useT();
  return <BackLink to={ADS_PATH}>{t("supplier.ads.backToSelection")}</BackLink>;
};

export default BackToAdsLink;
