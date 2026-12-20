import ConfirmModal from "@/components/modals/common/ConfirmModal";
import { useT } from "@/i18n";

/** Confirms withdrawing one of the caller's applications. */
const WithdrawApplicationModal = ({ application, withdrawing, onClose, onConfirm }) => {
  const t = useT();
  return (
    <ConfirmModal
      open={Boolean(application)}
      title={t("dash.recruitment.withdrawTitle")}
      description={
        application ? (
          <p className="text-[14px] leading-relaxed text-[#64748B]">
            {t("dash.recruitment.withdrawLead")}{" "}
            <span className="font-semibold text-deep-blue">
              {application.job?.title || t("dash.recruitment.thisJob")}
            </span>{" "}
            {t("dash.recruitment.withdrawTail")}
          </p>
        ) : null
      }
      confirmLabel={t("dash.recruitment.cancelApplication")}
      confirmingLabel={t("dash.profile.deleting")}
      cancelLabel={t("dash.recruitment.keep")}
      confirming={withdrawing}
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
};

export default WithdrawApplicationModal;
