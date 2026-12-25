import { useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  Briefcase,
  Building2,
  FileText,
  ArrowLeft,
  ArrowRight,
  Globe2,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useAuth } from "@/shared/hooks/useAuth";
import { getSafeRedirectPath } from "@/shared/router/utils/safeRedirect";
import { PRIVACY_PATH, TERMS_PATH } from "@/modules/public/legal";
import { CONTACT_PATH } from "@/modules/public/contact";
import {
  PasswordField,
  PasswordStrength,
} from "@/modules/auth/components/AuthFormFields";
import SelectField from "../components/SelectField";
import { COUNTRY_OPTIONS, FIELD_LIMITS, PROFILE_OPTIONS } from "../constant/constants";
import {
  Checkbox,
  FormLabel,
  Input,
  Textarea,
} from "@/components/form-controls";
import { useT } from "@/i18n";
import AuthBrandPanel from "@/modules/auth/components/AuthBrandPanel";
import logo from "@/assets/logo-02.png";

const FieldIcon = ({ icon: Icon }) => (
  <Icon
    className="mr-1.5 inline h-3.5 w-3.5 text-[#98A2B3]"
    strokeWidth={2.25}
    aria-hidden="true"
  />
);

const FormSection = ({ title, children }) => (
  <section className="space-y-4 border-t border-[#EAECF0] pt-5 first:border-t-0 first:pt-0 sm:space-y-5 sm:pt-6">
    <h2 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#98A2B3]">
      {title}
    </h2>
    {children}
  </section>
);

const RegisterView = () => {
  const t = useT();
  const navigate = useNavigate();
  const { register, loading, homePath } = useAuth();

  const [profileType, setProfileType] = useState("laboratory");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("Germany");
  const [city, setCity] = useState("");
  const [professionalInfo, setProfessionalInfo] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [step, setStep] = useState(1);

  const credentialsComplete = Boolean(
    email.trim() && password && confirmPassword,
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (step === 1) {
      if (!credentialsComplete) return;
      if (password !== confirmPassword) {
        toast.error(t("auth.register.errors.passwordMismatch"));
        return;
      }
      setStep(2);
      return;
    }

    if (!profileType) {
      toast.error(t("auth.register.errors.profileType"));
      return;
    }

    if (password !== confirmPassword) {
      toast.error(t("auth.register.errors.passwordMismatch"));
      return;
    }

    if (!acceptedTerms) {
      toast.error(t("auth.register.errors.terms"));
      return;
    }

    if (professionalInfo.length > FIELD_LIMITS.professionalInfo) {
      toast.error(
        t("auth.register.errors.professionalInfoTooLong", {
          max: FIELD_LIMITS.professionalInfo,
        }),
      );
      return;
    }

    const payload = {
      firstName,
      lastName,
      email,
      password,
      confirmPassword,
      profileType,
      jobTitle,
      company,
      country,
      city,
      phone,
      professionalInfo,
      acceptedTerms,
    };

    const result = await register(payload);

    if (!result.ok) {
      toast.error(result.error || t("auth.register.errors.fallback"));
      return;
    }

    toast.success(t("auth.register.success"));
    navigate(getSafeRedirectPath(result.redirectTo, homePath || "/feed"), {
      replace: true,
    });
  };

  return (
    <section className="flex min-h-screen w-full lg:h-screen lg:overflow-hidden">
    <AuthBrandPanel />
  
    <div className="relative flex flex-1 flex-col items-center overflow-x-hidden overflow-y-auto bg-secondary px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
      {/* Decorative background blobs */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden lg:absolute"
        aria-hidden="true"
      >
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-primary/10" />
        <div className="absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-primary/8" />
      </div>
  
      <div className="relative z-10 mx-auto my-auto w-full max-w-xl">
        <div className="mb-5 flex justify-center">
          <img
            src={logo}
            alt="Lab Unity"
            className="h-[72px] w-auto object-contain sm:h-[84px]"
          />
        </div>
  
        <div className="mb-6 text-center">
          <h1 className="text-[28px] font-bold tracking-[-0.02em] text-deep-blue sm:text-[32px]">
            {t("auth.register.title")}
          </h1>
          <p className="mx-auto mt-1.5 max-w-[540px] text-[14px] leading-[1.6] text-[#64748B] sm:text-[15px]">
            {t("auth.register.subtitle")}
          </p>
        </div>
  
        <div className="relative overflow-hidden rounded-2xl border border-white bg-white p-5 shadow-[0_18px_50px_rgba(10,26,68,0.08)] sm:p-8">
          {/* Corner Ribbon */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 z-10 hidden h-28 w-28 overflow-hidden sm:block"
          >
            <svg
              className="absolute right-[-36px] top-[30px] origin-center rotate-45 text-primary drop-shadow-sm"
              width="160"
              height="28"
              viewBox="0 0 160 28"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect width="160" height="28" fill="currentColor" />
              <text
                x="80"
                y="14"
                textAnchor="middle"
                dominantBaseline="central"
                fill="#fff"
                fontSize="11"
                fontWeight="600"
                letterSpacing="0.06em"
                style={{ fontFamily: "inherit" }}
              >
                {t("auth.register.ribbon")}
              </text>
            </svg>
          </div>
  
          <form className="space-y-6" onSubmit={handleSubmit}>
            {step === 1 ? (
              <>
                <FormSection title={t("auth.register.sections.security")}>
                  <div>
                    <FormLabel
                      variant="auth"
                      htmlFor="email"
                      className="mb-1.5 flex items-center gap-1.5"
                    >
                      <FieldIcon icon={Mail} />
                      {t("auth.register.fields.email")}
                    </FormLabel>
                    <Input
                      variant="auth"
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t("auth.register.fields.emailPlaceholder")}
                      autoComplete="email"
                      disabled={loading}
                      required
                    />
                  </div>
  
                  <PasswordField
                    id="password"
                    label={
                      <>
                        <FieldIcon icon={Lock} />
                        {t("auth.register.fields.password")}
                      </>
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    visible={showPassword}
                    onToggle={() => setShowPassword((prev) => !prev)}
                    disabled={loading}
                  />
                  <PasswordField
                    id="confirmPassword"
                    label={
                      <>
                        <FieldIcon icon={KeyRound} />
                        {t("auth.register.fields.confirmPassword")}
                      </>
                    }
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    visible={showConfirmPassword}
                    onToggle={() => setShowConfirmPassword((prev) => !prev)}
                    disabled={loading}
                  />
  
                  <PasswordStrength password={password} />
                </FormSection>
  
                <button
                  type="submit"
                  disabled={!credentialsComplete || loading}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3 text-[15px] font-semibold text-white shadow-[0_8px_20px_rgba(8,118,196,0.28)] transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {t("auth.register.next")}
                  <ArrowRight
                    className="h-4 w-4"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                </button>
              </>
            ) : (
              <>
                <FormSection title={t("auth.register.sections.about")}>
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
                      <option
                        key={value || "default"}
                        value={value}
                        disabled={!value}
                      >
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
                      placeholder={t(
                        "auth.register.fields.professionalInfoPlaceholder"
                      )}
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
                </FormSection>

                <FormSection title={t("auth.register.sections.contact")}>
                  <div>
                    <FormLabel
                      variant="auth"
                      htmlFor="phone"
                      className="mb-1.5 flex items-center gap-1.5"
                    >
                      <FieldIcon icon={Phone} />
                      {t("auth.register.fields.phone")}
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
                      required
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
                </FormSection>
  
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
                        <ArrowRight
                          className="h-4 w-4"
                          strokeWidth={2.2}
                          aria-hidden="true"
                        />
                      </>
                    )}
                  </button>
  
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#EAECF0] bg-white py-3 text-[15px] font-semibold text-deep-blue transition-colors hover:bg-secondary disabled:opacity-60"
                  >
                    <ArrowLeft
                      className="h-4 w-4"
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                    {t("auth.register.back")}
                  </button>
  
                  <p className="flex items-center justify-center gap-2 text-[13px] text-[#64748B]">
                    <ShieldCheck
                      className="h-4 w-4 text-[#98A2B3]"
                      strokeWidth={2}
                    />
                    {t("auth.register.noPayment")}
                  </p>
                </div>
              </>
            )}
          </form>
        </div>
  
        <p className="mt-5 flex flex-wrap items-center justify-center gap-1.5 text-center text-[13px] text-[#64748B] sm:mt-6 sm:text-[14px]">
          <Mail
            className="h-4 w-4 text-[#98A2B3]"
            strokeWidth={2.2}
            aria-hidden="true"
          />
          {t("auth.register.questions")}
          <Link
            to={CONTACT_PATH}
            className="font-medium text-primary hover:underline"
          >
            {t("auth.shared.contactUs")}
          </Link>
        </p>
      </div>
    </div>
  </section>
  );
};

export default RegisterView;