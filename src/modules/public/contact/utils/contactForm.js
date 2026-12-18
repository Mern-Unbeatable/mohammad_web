import { translate } from '@/i18n';
import { MESSAGE_MIN_LENGTH } from '../constant/constants';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const englishT = (key, vars) => translate('en', key, vars);

/** Trimmed request body; empty optional fields are left out. */
export const toContactPayload = (values) => {
  const payload = {
    fullName: values.fullName.trim(),
    email: values.email.trim(),
    inquiryType: values.inquiryType,
    message: values.message.trim(),
  };
  const phone = values.phone.trim();
  const company = values.company.trim();
  if (phone) payload.phone = phone;
  if (company) payload.company = company;
  return payload;
};

/** First problem with the form (translated with `t`), or '' when it can be sent. */
export const validateContactForm = (values, t = englishT) => {
  const payload = toContactPayload(values);
  if (!payload.fullName) return t('contact.errors.fullName');
  if (!EMAIL_PATTERN.test(payload.email)) return t('contact.errors.email');
  if (payload.message.length < MESSAGE_MIN_LENGTH) {
    return t('contact.errors.messageTooShort', { min: MESSAGE_MIN_LENGTH });
  }
  return '';
};
