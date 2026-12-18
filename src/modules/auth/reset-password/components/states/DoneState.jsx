import { Link } from 'react-router';
import { CheckCircle2 } from 'lucide-react';
import { useT } from '@/i18n';
import { LOGIN_PATH, PRIMARY_BUTTON_CLASS } from '../../constant/constants';

const DoneState = () => {
  const t = useT();
  return (
    <div className="space-y-5 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
        <CheckCircle2 className="h-7 w-7 text-primary" />
      </div>
      <p className="text-[15px] leading-[1.6] text-[#475467]">
        {t('auth.resetPassword.doneMessage')}
      </p>
      <Link to={LOGIN_PATH} replace className={PRIMARY_BUTTON_CLASS}>
        {t('auth.resetPassword.continueToSignIn')}
      </Link>
    </div>
  );
};

export default DoneState;
