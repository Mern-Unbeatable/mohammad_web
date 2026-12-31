import { Link } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  FileText,
  Globe2,
  Loader2,
  MapPin,
  Phone,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";
import { useT } from "@/i18n";
import { PRIVACY_PATH, TERMS_PATH } from "@/modules/public/legal";
import {
  Checkbox,
  FormLabel,
  Input,
  Textarea,
} from "@/components/form-controls";
import SelectField from "./SelectField";
import RegisterFormSection, { FieldIcon } from "./RegisterFormSection";
import {
  COUNTRY_OPTIONS,
  FIELD_LIMITS,
  PROFILE_OPTIONS,
} from "../constant/constants";

const RegisterDetailsStep = ({
  profileType,
  setProfileType,
  firstName,
  setFirstName,
  lastName,
  setLastName,
  jobTitle,
  setJobTitle,
  company,
  setCompany,
  professionalInfo,
  setProfessionalInfo,
  phone,
  setPhone,
  country,
  setCountry,
  city,
  setCity,
  acceptedTerms,
  setAcceptedTerms,
  loading,
  goBack,
}) => {
  const t = useT();

  return (
    <>
      <RegisterFormSection title={t("auth.register.sections.about")}>
        <SelectField
          id="profileType"
          label={
            <>
              <FieldIcon icon={Users} />
              {t("auth.register.fields.profileType")}
            </>
          }
          value={profileType}
          onChange={(e) => setProfileType(e.target.value)}
          disabled={loading}
        >
          {PROFILE_OPTIONS.map(({ value, labelKey }) => (
            <option key={value || "default"} value={value} disabled={!value}>
              {t(labelKey)}
            </option>
          ))}
        </SelectField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
          <div>
            <FormLabel
              variant="auth"
              htmlFor="firstName"
              className="mb-1.5 flex items-center gap-1.5"
            >
              <FieldIcon icon={User} />
              {t("auth.register.fields.firstName")}
            </FormLabel>
            <Input
              variant="auth"
              id="firstName"
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              maxLength={FIELD_LIMITS.firstName}
              placeholder={t("auth.register.fields.firstNamePlaceholder")}
              autoComplete="given-name"
              disabled={loading}
              required
            />
          </div>
          <div>
            <FormLabel
              variant="auth"
              htmlFor="lastName"
              className="mb-1.5 flex items-center gap-1.5"
            >
              <FieldIcon icon={User} />
              {t("auth.register.fields.lastName")}
            </FormLabel>
            <Input
              variant="auth"
              id="lastName"
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              maxLength={FIELD_LIMITS.lastName}
              placeholder={t("auth.register.fields.lastNamePlaceholder")}
              autoComplete="family-name"
              disabled={loading}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
          <div>
            <FormLabel
              variant="auth"
              htmlFor="jobTitle"
              className="mb-1.5 flex items-center gap-1.5"
            >
              <FieldIcon icon={Briefcase} />
              {t("auth.register.fields.jobTitle")}
            </FormLabel>
            <Input
              variant="auth"
              id="jobTitle"
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              maxLength={FIELD_LIMITS.jobTitle}
              placeholder={t("auth.register.fields.jobTitlePlaceholder")}
              autoComplete="organization-title"
              disabled={loading}
              required
            />
          </div>
          <div>
            <FormLabel
              variant="auth"
              htmlFor="company"
              className="mb-1.5 flex items-center gap-1.5"
            >
              <FieldIcon icon={Building2} />
              {t("auth.register.fields.company")}
            </FormLabel>
            <Input
              variant="auth"
              id="company"
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              maxLength={FIELD_LIMITS.company}
              placeholder="Acme Labs"
              autoComplete="organization"
              disabled={loading}
              required
            />
          </div>
        </div>

        <div>
          <FormLabel
            variant="auth"
            htmlFor="professionalInfo"
            className="mb-1.5 flex items-center gap-1.5"
          >
            <FieldIcon icon={FileText} />
            {t("auth.register.fields.professionalInfo")}
          </FormLabel>
          <Textarea
            variant="auth"
            id="professionalInfo"
            rows={4}
            value={professionalInfo}
            onChange={(e) => setProfessionalInfo(e.target.value)}
            maxLength={FIELD_LIMITS.professionalInfo}
            placeholder={t("auth.register.fields.professionalInfoPlaceholder")}
            className="resize-none"
            disabled={loading}
            aria-describedby="professionalInfo-count"
          />
          <p
            id="professionalInfo-count"
            className={`mt-1.5 text-right text-[12px] tabular-nums ${
              professionalInfo.length >= FIELD_LIMITS.professionalInfo
                ? "text-red-500"
                : "text-[#98A2B3]"
            }`}
          >
            {professionalInfo.length}/{FIELD_LIMITS.professionalInfo}
          </p>
        </div>
      </RegisterFormSection>

      <RegisterFormSection title={t("auth.register.sections.contact")}>
        <div>
          <FormLabel
            variant="auth"
            htmlFor="phone"
            className="mb-1.5 flex items-center gap-1.5"
          >
            <FieldIcon icon={Phone} />
            {t("auth.register.fields.phone")}
            <span className="font-normal text-[#98A2B3]">
              ({t("auth.register.fields.optional")})
            </span>
          </FormLabel>
          <Input
            variant="auth"
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            maxLength={FIELD_LIMITS.phone}
            placeholder="+49123456789"
            autoComplete="tel"
            disabled={loading}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
          <SelectField
            id="country"
            label={
              <>
                <FieldIcon icon={Globe2} />
                {t("auth.register.fields.country")}
              </>
            }
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            disabled={loading}
          >
            {COUNTRY_OPTIONS.map(({ value, labelKey }) => (
              <option key={value} value={value}>
                {t(labelKey)}
              </option>
            ))}
          </SelectField>

          <div>
            <FormLabel
              variant="auth"
              htmlFor="city"
              className="mb-1.5 flex items-center gap-1.5"
            >
              <FieldIcon icon={MapPin} />
              {t("auth.register.fields.city")}
            </FormLabel>
            <Input
              variant="auth"
              id="city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              maxLength={FIELD_LIMITS.city}
              placeholder={t("auth.register.fields.cityPlaceholder")}
              autoComplete="address-level2"
              disabled={loading}
            />
          </div>
        </div>
      </RegisterFormSection>

      <div className="space-y-4 border-t border-[#EAECF0] pt-5 sm:space-y-5 sm:pt-6">
        <label className="flex cursor-pointer items-start gap-2.5">
          <Checkbox
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            disabled={loading}
            className="mt-0.5"
          />
          <span className="text-[13px] leading-[1.6] text-[#475467] sm:text-[14px]">
            {t("auth.register.terms.prefix")}{" "}
            <Link
              to={TERMS_PATH}
              rel="noopener noreferrer"
              className="font-medium text-primary hover:underline"
            >
              {t("auth.register.terms.termsLink")}
            </Link>{" "}
            {t("auth.register.terms.and")}{" "}
            <Link
              to={PRIVACY_PATH}
              rel="noopener noreferrer"
              className="font-medium text-primary hover:underline"
            >
              {t("auth.register.terms.privacyLink")}
            </Link>
            {t("auth.register.terms.suffix")}
          </span>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3 text-[15px] font-semibold text-white shadow-[0_8px_20px_rgba(8,118,196,0.28)] transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {t("auth.register.submitting")}
            </>
          ) : (
            <>
              {t("auth.register.submit")}
              <ArrowRight className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
            </>
          )}
        </button>

        <button
          type="button"
          onClick={goBack}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#EAECF0] bg-white py-3 text-[15px] font-semibold text-deep-blue transition-colors hover:bg-secondary disabled:opacity-60"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
          {t("auth.register.back")}
        </button>

        <p className="flex items-center justify-center gap-2 text-[13px] text-[#64748B]">
          <ShieldCheck className="h-4 w-4 text-[#98A2B3]" strokeWidth={2} />
          {t("auth.register.noPayment")}
        </p>
      </div>
    </>
  );
};

export default RegisterDetailsStep;
