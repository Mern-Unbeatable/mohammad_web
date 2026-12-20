import { Link } from 'react-router';
import { MailCheck } from 'lucide-react';
import { useT } from '@/i18n';
import { resendLabel } from '../utils/cooldown';
import { LOGIN_PATH } from '../constant/constants';

/** "Check your email" confirmation with resend (after cooldown) and change-email. */
const LinkSentState = ({ email, loading, secondsLeft, onResend, onChangeEmail }) => {
  const t = useT();
  return (
    <div className="space-y-5 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
        <MailCheck className="h-7 w-7 text-primary" />
      </div>
      <p className="text-[15px] leading-[1.6] text-[#475467]">
        {t('auth.forgotPassword.sent.prefix')}{' '}
        <span className="font-semibold text-deep-blue">{email}</span>
        {t('auth.forgotPassword.sent.suffix')}
      </p>

      <Link
        to={LOGIN_PATH}
        className="flex w-full items-center justify-center rounded-md bg-primary py-3 text-[15px] font-semibold text-white transition-opacity hover:opacity-90"
      >
        {t('auth.shared.backToSignIn')}
      </Link>

      <p className="text-[14px] text-[#64748B]">
        {t('auth.forgotPassword.sent.notReceived')}{' '}
        <button
          type="button"
          onClick={onResend}
          disabled={loading || secondsLeft > 0}
          className="font-medium text-primary hover:underline disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:no-underline"
        >
          {resendLabel({ loading, secondsLeft }, t)}
        </button>
        .
      </p>
      <button
        type="button"
        onClick={onChangeEmail}
        disabled={loading}
        className="text-[14px] font-medium text-[#475467] hover:text-deep-blue hover:underline"
      >
        {t('auth.forgotPassword.sent.differentEmail')}
      </button>
    </div>
  );
};

export default LinkSentState;
