import Card from "@/components/ui/Card";
import { Textarea } from "@/components/form-controls";
import CvUploadField from "@/components/recruitment/CvUploadField";
import { useT } from "@/i18n";

/** In-app application form with a required CV and an optional cover letter. */
const ApplyForm = ({
  coverLetter,
  onCoverLetterChange,
  cvFile,
  onSelectCv,
  onRemoveCv,
  cvError,
  applying,
  onSubmit,
  onCancel,
}) => {
  const t = useT();
  return (
  <Card className="mt-5">
    <form onSubmit={onSubmit} className="space-y-4 p-5 sm:p-6">
      <div>
        <h2 className="text-[16px] font-bold text-deep-blue">{t("dash.recruitment.applyTitle")}</h2>
        <p className="mt-1 text-[13px] text-[#64748B]">{t("dash.recruitment.applyHint")}</p>
      </div>
      <CvUploadField
        file={cvFile}
        onSelect={onSelectCv}
        onRemove={onRemoveCv}
        error={cvError}
        disabled={applying}
      />
      <Textarea
        value={coverLetter}
        onChange={(e) => onCoverLetterChange(e.target.value)}
        rows={4}
        placeholder={t("dash.recruitment.coverLetter")}
        className="resize-y"
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={applying}
          className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#066BB0] disabled:opacity-60"
        >
          {applying ? t("dash.recruitment.submitting") : t("dash.recruitment.submit")}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center justify-center rounded-lg border border-[#E4E7EC] px-5 py-2.5 text-[13px] font-semibold text-[#475467] hover:bg-[#F9FAFB]"
        >
          {t("dash.common.cancel")}
        </button>
      </div>
    </form>
  </Card>
  );
};

export default ApplyForm;
