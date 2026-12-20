import Card from "@/components/ui/Card";
import { JobPostForm } from "@/modules/dash/user/recruitment";
import { EMPLOYMENT_TYPE_OPTIONS } from "@/features/dash/supplier/recruitment";
import { useT } from "@/i18n";
import { JOB_LEVEL_OPTIONS } from "../../utils/jobForm";

/** Title block and the shared job form, worded for create or edit. */
const JobFormCard = ({
  isEdit,
  form,
  saving,
  cancelHref,
  onFieldChange,
  onSubmit,
  onImageChange,
  onUploadImage,
}) => {
  const t = useT();
  return (
    <Card>
      <div className="border-b border-[#EAECF0] px-5 py-5 sm:px-8 sm:py-6">
        <h1 className="text-[22px] font-bold text-deep-blue sm:text-[24px]">
          {isEdit ? t("supplier.recruitment.editJob") : t("supplier.recruitment.postAJob")}
        </h1>
        <p className="mt-1 text-[14px] text-[#64748B]">
          {isEdit ? t("supplier.recruitment.editHint") : t("supplier.recruitment.createHint")}
        </p>
      </div>

      <JobPostForm
        form={form}
        onFieldChange={onFieldChange}
        onSubmit={onSubmit}
        saving={saving}
        employmentOptions={EMPLOYMENT_TYPE_OPTIONS}
        levelOptions={JOB_LEVEL_OPTIONS}
        submitLabel={isEdit ? t("supplier.recruitment.saveChanges") : t("supplier.recruitment.publish")}
        savingLabel={isEdit ? t("supplier.recruitment.saving") : t("supplier.recruitment.publishing")}
        cancelHref={cancelHref}
        onImageChange={onImageChange}
        onUploadImage={onUploadImage}
      />
    </Card>
  );
};

export default JobFormCard;
