import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "react-hot-toast";
import { useAuth } from "@/shared/hooks/useAuth";
import { getSafeRedirectPath } from "@/shared/router/utils/safeRedirect";
import { useT } from "@/i18n";
import { FIELD_LIMITS } from "../constant/constants";

/** Register form state, two-step navigation, and account creation. */
export const useRegisterForm = () => {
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

    const result = await register({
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
      phone: phone.trim() || undefined,
      professionalInfo,
      acceptedTerms,
    });

    if (!result.ok) {
      toast.error(result.error || t("auth.register.errors.fallback"));
      return;
    }

    toast.success(t("auth.register.success"));
    navigate(getSafeRedirectPath(result.redirectTo, homePath || "/feed"), {
      replace: true,
    });
  };

  return {
    loading,
    step,
    credentialsComplete,
    handleSubmit,
    goBack: () => setStep(1),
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
    email,
    setEmail,
    phone,
    setPhone,
    country,
    setCountry,
    city,
    setCity,
    professionalInfo,
    setProfessionalInfo,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    acceptedTerms,
    setAcceptedTerms,
  };
};
