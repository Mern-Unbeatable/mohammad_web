import { ArrowRight, KeyRound, Lock, Mail } from "lucide-react";
import { useT } from "@/i18n";
import { FormLabel, Input } from "@/components/form-controls";
import {
  PasswordField,
  PasswordStrength,
} from "@/modules/auth/components/AuthFormFields";
import RegisterFormSection, { FieldIcon } from "./RegisterFormSection";

const RegisterCredentialsStep = ({
  email,
  setEmail,
  password,
  setPassword,
  confirmPassword,
  setConfirmPassword,
  showPassword,
  setShowPassword,
  showConfirmPassword,
  setShowConfirmPassword,
  credentialsComplete,
  loading,
}) => {
  const t = useT();

  return (
    <>
      <RegisterFormSection title={t("auth.register.sections.security")}>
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
      </RegisterFormSection>

      <button
        type="submit"
        disabled={!credentialsComplete || loading}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3 text-[15px] font-semibold text-white shadow-[0_8px_20px_rgba(8,118,196,0.28)] transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {t("auth.register.next")}
        <ArrowRight className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
      </button>
    </>
  );
};

export default RegisterCredentialsStep;
