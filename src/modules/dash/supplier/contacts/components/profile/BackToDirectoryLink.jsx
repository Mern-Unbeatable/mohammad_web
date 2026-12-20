import BackLink from "@/components/layout/BackLink";
import { useT } from "@/i18n";
import { CONTACTS_PATH } from "../../constant/constants";

const BackToDirectoryLink = () => {
  const t = useT();
  return <BackLink to={CONTACTS_PATH}>{t("supplier.contacts.back")}</BackLink>;
};

export default BackToDirectoryLink;
