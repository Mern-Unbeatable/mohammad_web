import { SUPPORT_CONTACT } from '@/shared/constants/support';
import { translate } from '@/i18n';
import { MAIL_SUBJECTS } from '../constant/constants';

const english = (key, vars) => translate('en', key, vars);

/** Suspension details passed in history state by the login page. */
export const readSupportState = (state) => ({
  accountEmail: state?.email || '',
  reason: state?.reason || '',
  isSuspension: Boolean(state?.suspended),
});

/** Prefilled mailto link; with an `email` it is a suspension appeal. */
export const buildMailto = ({ email, reason }, t = english) => {
  const subject = t(email ? MAIL_SUBJECTS.suspension : MAIL_SUBJECTS.general);
  const greeting = t('auth.contactSupport.mail.greeting');
  const lines = email
    ? [
        greeting,
        '',
        t('auth.contactSupport.mail.suspended', { email }),
        ...(reason ? [t('auth.contactSupport.mail.reason', { reason })] : []),
        '',
        t('auth.contactSupport.mail.appeal'),
        '',
      ]
    : [greeting, ''];
  const params = new URLSearchParams({ subject, body: lines.join('\n') });
  return `mailto:${SUPPORT_CONTACT.email}?${params.toString().replace(/\+/g, '%20')}`;
};
