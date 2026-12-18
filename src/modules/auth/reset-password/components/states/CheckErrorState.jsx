import { RefreshCw } from 'lucide-react';
import Notice from '../common/Notice';
import BackToSignIn from '@/modules/auth/components/BackToSignIn';
import { useT } from '@/i18n';
import { CHECK_FAILED_MESSAGE, PRIMARY_BUTTON_CLASS } from '../../constant/constants';

/** The link could not be verified (network / server); offer a retry. */
const CheckErrorState = ({ message, onRetry }) => {
  const t = useT();
  return (
    <div className="space-y-5">
      <Notice>
        <p>{message || t(CHECK_FAILED_MESSAGE)}</p>
      </Notice>
      <button type="button" onClick={onRetry} className={PRIMARY_BUTTON_CLASS}>
        <RefreshCw className="mr-2 h-4 w-4" />
        {t('auth.resetPassword.tryAgain')}
      </button>
      <BackToSignIn />
    </div>
  );
};

export default CheckErrorState;
