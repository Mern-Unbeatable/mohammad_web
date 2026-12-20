export const CONTACT_PATH = '/contact';

export const CONTACT_EMAIL = 'info@labunity.be';

/** Values must match the server's INQUIRY_TYPES. */
export const INQUIRY_OPTIONS = [
  { value: 'general', labelKey: 'contact.inquiry.general' },
  { value: 'membership', labelKey: 'contact.inquiry.membership' },
  { value: 'partnership', labelKey: 'contact.inquiry.partnership' },
  { value: 'technical', labelKey: 'contact.inquiry.technical' },
];

export const EMPTY_CONTACT_FORM = {
  fullName: '',
  email: '',
  phone: '',
  company: '',
  inquiryType: 'general',
  message: '',
};

export const MESSAGE_MIN_LENGTH = 10;
export const MESSAGE_MAX_LENGTH = 5000;
