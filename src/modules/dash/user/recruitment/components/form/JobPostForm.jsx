import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Link } from "react-router";
import { WORKPLACE_TYPE_OPTIONS } from "@/features/recruitment/jobWorkplace";
import JobImageField from "./JobImageField";
import { Input, Select, Textarea } from "@/components/form-controls";
import { knownLabel, useT } from "@/i18n";

const FormSection = ({ title, description, children }) => (
  <section className="grid gap-5 px-5 py-6 sm:px-8 sm:py-7 lg:grid-cols-[180px_minmax(0,1fr)] lg:gap-16">
    <div>
      <h2 className="text-[15px] font-bold text-deep-blue">{title}</h2>
      {description ? (
        <p className="mt-1 text-[13px] leading-relaxed text-[#64748B]">
          {description}
        </p>
      ) : null}
    </div>
    <div className="space-y-5">{children}</div>
  </section>
);

const Field = ({
  id,
  label,
  required = false,
  optional = false,
  hint,
  children,
}) => {
  const t = useT();
  return (
  <div>
    <label
      htmlFor={id}
      className="mb-1.5 flex items-center gap-1.5 text-[13px] font-bold text-deep-blue"
    >
      {label}
      {required ? (
        <span className="text-pink-light" aria-hidden="true">
          *
        </span>
      ) : null}
      {optional ? (
        <span className="rounded-full bg-[#F2F4F7] px-2 py-px text-[11px] font-medium text-[#64748B]">
          {t("dash.recruitment.optional")}
        </span>
      ) : null}
    </label>
    {children}
    {hint ? <p className="mt-1.5 text-[12px] text-[#64748B]">{hint}</p> : null}
  </div>
  );
};

const SelectField = ({ id, value, onChange, options, disabled, optionPrefix }) => {
  const t = useT();
  return (
  <Select
    variant="prominent"
    id={id}
    value={value}
    onChange={onChange}
    disabled={disabled}
  >
    {options.map((item) => (
      <option key={item} value={item}>
        {optionPrefix ? knownLabel(t, optionPrefix, item) : item}
      </option>
    ))}
  </Select>
  );
};

/**
 * Shared create / edit job form. The parent owns the state and submit logic;
 * `onFieldChange(key)` must return an input change handler.
 */
const JobPostForm = ({
  form,
  onFieldChange,
  onSubmit,
  saving = false,
  employmentOptions,
  workplaceOptions = WORKPLACE_TYPE_OPTIONS,
  levelOptions,
  submitLabel,
  savingLabel,
  cancelHref,
  onImageChange,
  onUploadImage,
}) => {
  const t = useT();
  const [imageUploading, setImageUploading] = useState(false);

  const handleSubmit = (event) => {
    if (imageUploading) {
      event.preventDefault();
      return;
    }
    onSubmit(event);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="divide-y divide-[#EAECF0]">
        <FormSection
          title={t("dash.recruitment.basics")}
          description={t("dash.recruitment.basicsHint")}
        >
          {onUploadImage ? (
            <JobImageField
              value={form.imageUrl}
              onChange={onImageChange}
              onUpload={onUploadImage}
              onUploadingChange={setImageUploading}
              disabled={saving}
            />
          ) : null}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field id="title" label={t("dash.recruitment.jobTitle")} required>
              <Input
                variant="prominent"
                id="title"
                type="text"
                value={form.title}
                onChange={onFieldChange("title")}
                placeholder={t("dash.recruitment.titlePlaceholder")}
                required
                disabled={saving}
              />
            </Field>
            <Field id="company" label={t("dash.recruitment.company")} required>
              <Input
                variant="prominent"
                id="company"
                type="text"
                value={form.company}
                onChange={onFieldChange("company")}
                placeholder={t("dash.recruitment.companyPlaceholder")}
                required
                disabled={saving}
              />
            </Field>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field id="location" label={t("dash.recruitment.location")} required>
              <Input
                variant="prominent"
                id="location"
                type="text"
                value={form.location}
                onChange={onFieldChange("location")}
                placeholder={t("dash.recruitment.locationPlaceholder")}
                required
                disabled={saving}
              />
            </Field>
            <Field id="employmentType" label={t("dash.recruitment.employment")} required>
              <SelectField
                id="employmentType"
                value={form.employmentType}
                onChange={onFieldChange("employmentType")}
                options={employmentOptions}
                optionPrefix="dash.recruitment.employmentTypes"
                disabled={saving}
              />
            </Field>
          </div>
          <fieldset disabled={saving}>
            <legend className="mb-1.5 flex items-center gap-1.5 text-[13px] font-bold text-deep-blue">
              {t("dash.recruitment.workplace")}
              <span className="text-pink-light" aria-hidden="true">
                *
              </span>
            </legend>
            <div className="grid grid-cols-3 gap-1 rounded-lg border border-[#D0D5DD] bg-[#F9FAFB] p-1">
              {workplaceOptions.map((option) => {
                const checked = form.workplaceType === option;
                return (
                  <label
                    key={option}
                    className={`cursor-pointer rounded-md px-3 py-2 text-center text-[13px] font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/30 ${
                      checked
                        ? "bg-white text-primary shadow-sm"
                        : "text-[#64748B] hover:text-deep-blue"
                    }`}
                  >
                    <input
                      type="radio"
                      name="workplaceType"
                      value={option}
                      checked={checked}
                      onChange={onFieldChange("workplaceType")}
                      className="sr-only"
                    />
                    {knownLabel(t, "dash.recruitment.workplaces", option)}
                  </label>
                );
              })}
            </div>
          </fieldset>
        </FormSection>

        <FormSection
          title={t("dash.recruitment.compensation")}
          description={t("dash.recruitment.compensationHint")}
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field id="salary" label={t("dash.recruitment.salary")} optional>
              <Input
                variant="prominent"
                id="salary"
                type="text"
                value={form.salary}
                onChange={onFieldChange("salary")}
                placeholder={t("dash.recruitment.salaryPlaceholder")}
                disabled={saving}
              />
            </Field>
            <Field id="level" label={t("dash.recruitment.level")} required>
              <SelectField
                id="level"
                value={form.level}
                onChange={onFieldChange("level")}
                options={levelOptions}
                optionPrefix="dash.recruitment.levels"
                disabled={saving}
              />
            </Field>
          </div>
        </FormSection>

        <FormSection
          title={t("dash.recruitment.details")}
          description={t("dash.recruitment.detailsHint")}
        >
          <Field
            id="description"
            label={t("dash.recruitment.jobDescription")}
            required
            hint={t("dash.recruitment.descriptionHint")}
          >
            <Textarea
              variant="prominent"
              id="description"
              value={form.description}
              onChange={onFieldChange("description")}
              rows={7}
              className="resize-y leading-relaxed"
              required
              disabled={saving}
            />
          </Field>
          <Field
            id="requirements"
            label={t("dash.recruitment.requirements")}
            required
            hint={t("dash.recruitment.requirementsHint")}
          >
            <Textarea
              variant="prominent"
              id="requirements"
              value={form.requirements}
              onChange={onFieldChange("requirements")}
              rows={5}
              placeholder={t("dash.recruitment.requirementsPlaceholder")}
              className="resize-y leading-relaxed"
              required
              disabled={saving}
            />
          </Field>
        </FormSection>

        <FormSection
          title={t("dash.recruitment.howToApply")}
          description={t("dash.recruitment.howToApplyHint")}
        >
          <Field
            id="applyLink"
            label={t("dash.recruitment.applyLink")}
            optional
            hint={t("dash.recruitment.applyLinkHint")}
          >
            <Input
              variant="prominent"
              id="applyLink"
              type="url"
              value={form.applyLink}
              onChange={onFieldChange("applyLink")}
              placeholder={t("dash.recruitment.applyLinkPlaceholder")}
              disabled={saving}
            />
          </Field>
        </FormSection>
      </div>

      <div className="flex flex-col-reverse gap-3 rounded-b-xl border-t border-[#EAECF0] bg-[#F9FAFB] px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-8">
        {cancelHref ? (
          <Link
            to={cancelHref}
            className="inline-flex items-center justify-center rounded-lg border border-[#D0D5DD] bg-white px-5 py-2.5 text-[13px] font-semibold text-[#344054] hover:bg-[#F2F4F7]"
          >
            {t("dash.common.cancel")}
          </Link>
        ) : null}
        <button
          type="submit"
          disabled={saving || imageUploading}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-[13px] font-semibold text-white shadow-sm hover:bg-[#066BB0] disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {saving ? savingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default JobPostForm;
