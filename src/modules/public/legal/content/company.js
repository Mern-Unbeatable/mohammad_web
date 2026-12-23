import { CONTACT_EMAIL } from '@/modules/public/contact/constant/constants';

export const COMPANY = {
  name: 'Global Medical Transport SRL',
  address: 'Chaussée de Bruxelles 176, 6040 Jumet, Belgium',
  enterpriseNumber: '1021.030.215',
  vat: 'BE 1021.030.215',
  email: CONTACT_EMAIL,
};

export const COMPANY_ADDRESS_BY_LOCALE = {
  en: COMPANY.address,
  fr: 'Chaussée de Bruxelles 176, 6040 Jumet, Belgique',
  nl: 'Chaussée de Bruxelles 176, 6040 Jumet, België',
};
