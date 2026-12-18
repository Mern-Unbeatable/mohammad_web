import { Loader2 } from 'lucide-react';
import { PasswordField, PasswordStrength } from '@/modules/auth/components/AuthFormFields';
import Notice from '../common/Notice';
import BackToSignIn from '@/modules/auth/components/BackToSignIn';
import { useT } from '@/i18n';
import { PRIMARY_BUTTON_CLASS } from '../../constant/constants';

/** New + confirm password, strength meter, submit and link expiry. */
const ResetPasswordForm = ({
  password,
  confirmPassword,
  showPassword,
  showConfirmPassword,
  formError,
  loading,
  expiry,
  onPasswordChange,
  onConfirmPasswordChange,
  togglePassword,
  toggleConfirmPassword,
  onSubmit,
}) => {
  const t = useT();
  return (
    <form className="space-y-5" onSubmit={onSubmit} noValidate>
      {formError && (
        <Notice>
          <p role="alert">{formError}</p>
        </Notice>
      )}

      <PasswordField
        id="password"
        label={t('auth.resetPassword.newPassword')}
        value={password}
        onChange={onPasswordChange}
        visible={showPassword}
        onToggle={togglePassword}
        autoComplete="new-password"
        disabled={loading}
      />
      <PasswordField
        id="confirmPassword"
        label={t('auth.resetPassword.confirmNewPassword')}
        value={confirmPassword}
        onChange={onConfirmPasswordChange}
        visible={showConfirmPassword}
        onToggle={toggleConfirmPassword}
        autoComplete="new-password"
        disabled={loading}
      />

      <PasswordStrength password={password} />

      <button type="submit" disabled={loading} className={PRIMARY_BUTTON_CLASS}>
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {t('auth.resetPassword.submitting')}
          </>
        ) : (
          t('auth.resetPassword.submit')
        )}
      </button>

      {expiry && (
        <p className="text-center text-[13px] text-[#98A2B3]">
          {t('auth.resetPassword.validUntil', { time: expiry })}
        </p>
      )}

      <BackToSignIn />
    </form>
  );
};

export default ResetPasswordForm;
