import { useSelector } from "react-redux";
import PanelPageHeader from "@/components/layout/PanelPageHeader";
import { RecruitmentToolbar } from "@/modules/dash/user/recruitment";
import { selectSupplierNewApplicationTotal } from "@/features/dash/supplier/recruitment";
import { useT } from "@/i18n";
import RecruitmentActions from "./RecruitmentActions";
import { JOB_BASE } from "../../constant/constants";

/**
 * Page header with the view actions, then the shared search toolbar.
 * Remaining props (filters, handlers) go to `RecruitmentToolbar`.
 */
const RecruitmentHeader = ({ activeView, ...toolbarProps }) => {
  const t = useT();
  const newApplications = useSelector(selectSupplierNewApplicationTotal);

  return (
    <>
      <PanelPageHeader
        title={t("supplier.recruitment.title")}
        subtitle={t("supplier.recruitment.subtitle")}
        action={<RecruitmentActions activeView={activeView} newApplications={newApplications} />}
      />

      <RecruitmentToolbar
        {...toolbarProps}
        basePath={JOB_BASE}
        showTitle={false}
        showActions={false}
      />
    </>
  );
};

export default RecruitmentHeader;
