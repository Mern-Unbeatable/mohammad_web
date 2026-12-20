import { useParams } from "react-router";
import { Loader2 } from "lucide-react";
import BackLink from "@/components/layout/BackLink";
import DashboardPage from "@/components/layout/DashboardPage";
import Card from "@/components/ui/Card";
import { EMPLOYMENT_TYPE_OPTIONS } from "@/features/dash/user/recruitment";
import JobPostForm from "../components/form/JobPostForm";
import { useJobForm } from "../hooks/useJobForm";
import { MY_JOBS_PATH } from "../constant/constants";
import { JOB_LEVEL_OPTIONS } from "../utils/jobForm";
import { useT } from "@/i18n";

const PostJobView = () => {
  const t = useT();
  const { jobId } = useParams();
  const jobForm = useJobForm(jobId);
  const { isEdit } = jobForm;

  if (jobForm.loadingJob) {
    return (
      <DashboardPage width="6xl">
        <div className="flex h-64 items-center justify-center rounded-xl bg-white shadow-sm">
          <Loader2 className="mr-2 h-6 w-6 animate-spin text-primary" />
          <span className="text-[14px] font-medium text-[#64748B]">{t("dash.recruitment.loadingJob")}</span>
        </div>
      </DashboardPage>
    );
  }

  return (
    <DashboardPage width="6xl">
      <BackLink to={MY_JOBS_PATH} className="mb-5">
        {t("dash.recruitment.backMine")}
      </BackLink>

      <Card>
        <div className="border-b border-[#EAECF0] px-5 py-5 sm:px-8 sm:py-6">
          <h1 className="text-[22px] font-bold text-deep-blue sm:text-[24px]">
            {isEdit ? t("dash.recruitment.editTitle") : t("dash.recruitment.postTitle")}
          </h1>
          <p className="mt-1 text-[14px] text-[#64748B]">
            {isEdit
              ? t("dash.recruitment.editHint")
              : t("dash.recruitment.postHint")}
          </p>
        </div>

        <JobPostForm
          form={jobForm.form}
          onFieldChange={jobForm.fieldChange}
          onSubmit={jobForm.submit}
          saving={jobForm.saving}
          employmentOptions={EMPLOYMENT_TYPE_OPTIONS}
          levelOptions={JOB_LEVEL_OPTIONS}
          submitLabel={isEdit ? t("dash.recruitment.saveChanges") : t("dash.recruitment.publishJob")}
          savingLabel={isEdit ? t("dash.recruitment.saving") : t("dash.recruitment.publishing")}
          cancelHref={MY_JOBS_PATH}
          onImageChange={jobForm.setImageUrl}
          onUploadImage={jobForm.uploadImage}
        />
      </Card>
    </DashboardPage>
  );
};

export default PostJobView;
