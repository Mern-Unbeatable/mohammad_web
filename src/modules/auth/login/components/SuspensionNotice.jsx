import { Link } from 'react-router';
import { AlertCircle, Mail } from 'lucide-react';
import { CONTACT_SUPPORT_PATH } from '@/shared/constants/support';
import { useT } from '@/i18n';

const SuspensionNotice = ({ reason, email }) => {
  const t = useT();
  return (
    <div
      role="alert"
      className="mb-6 flex gap-3 rounded-md border border-red-200 bg-red-50 p-4 text-left"
    >
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
      <div className="min-w-0 text-[14px] leading-[1.6] text-red-700">
        <p className="font-semibold">{t('auth.suspension.title')}</p>
        {reason ? (
          <p className="mt-1 whitespace-pre-wrap break-words">
            {t('auth.suspension.withReason', { reason })}
          </p>
        ) : (
          <p className="mt-1">{t('auth.suspension.noReason')}</p>
        )}
        <p className="mt-1 text-red-600">{t('auth.suspension.mistake')}</p>
        <Link
          to={CONTACT_SUPPORT_PATH}
          state={{ suspended: true, email, reason }}
          className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-red-600 px-3.5 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-red-700"
        >
          <Mail className="h-4 w-4" />
          {t('auth.suspension.contactSupport')}
        </Link>
      </div>
    </div>
  );
};

export default SuspensionNotice;
