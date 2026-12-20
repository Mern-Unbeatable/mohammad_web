import ConfirmModal from "@/components/modals/common/ConfirmModal";
import { useT } from "@/i18n";

/** Confirms permanently deleting one of the caller's job posts. */
const DeleteJobModal = ({ job, deleting, onClose, onConfirm }) => {
  const t = useT();
  return (
    <ConfirmModal
      open={Boolean(job)}
      title={t("dash.recruitment.deleteTitle")}
      description={
        job ? (
          <p className="text-[14px] leading-relaxed text-[#64748B]">
            {t("dash.recruitment.deleteLead")}{" "}
            <span className="font-semibold text-deep-blue">{job.title || t("dash.recruitment.thisJob")}</span>
            {job.company ? (
              <>
                {" "}
                {t("dash.recruitment.deleteAt")}{" "}
                <span className="font-semibold text-deep-blue">{job.company}</span>
              </>
            ) : null}
            {t("dash.recruitment.deleteTail")}
          </p>
        ) : null
      }
      confirmLabel={t("dash.common.delete")}
      confirmingLabel={t("dash.profile.deleting")}
      cancelLabel={t("dash.common.cancel")}
      confirming={deleting}
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
};

export default DeleteJobModal;
