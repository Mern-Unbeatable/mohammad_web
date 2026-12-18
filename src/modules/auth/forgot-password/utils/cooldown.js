import { translate } from '@/i18n';
import { RESEND_COOLDOWN_SECONDS } from '../constant/constants';

const english = (key, vars) => translate('en', key, vars);

/** Timestamp (ms) when another email may be requested. */
export const cooldownEnd = (sentAt) => sentAt + RESEND_COOLDOWN_SECONDS * 1000;

/** Whole seconds until `cooldownUntil`, never negative. */
export const secondsUntil = (cooldownUntil, now) =>
  Math.max(0, Math.ceil((cooldownUntil - now) / 1000));

export const resendLabel = ({ loading, secondsLeft }, t = english) => {
  if (loading) return t('auth.forgotPassword.resend.sending');
  if (secondsLeft > 0) return t('auth.forgotPassword.resend.cooldown', { seconds: secondsLeft });
  return t('auth.forgotPassword.resend.idle');
};
