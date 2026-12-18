import { TERMS_SECTIONS as TERMS_EN } from './termsOfService';
import { TERMS_SECTIONS as TERMS_FR } from './termsOfService.fr';
import { TERMS_SECTIONS as TERMS_NL } from './termsOfService.nl';
import { PRIVACY_SECTIONS as PRIVACY_EN } from './privacyPolicy';
import { PRIVACY_SECTIONS as PRIVACY_FR } from './privacyPolicy.fr';
import { PRIVACY_SECTIONS as PRIVACY_NL } from './privacyPolicy.nl';

/** Section lists per locale; English is the authoritative text. */
export const LEGAL_CONTENT = {
  en: { terms: TERMS_EN, privacy: PRIVACY_EN },
  fr: { terms: TERMS_FR, privacy: PRIVACY_FR },
  nl: { terms: TERMS_NL, privacy: PRIVACY_NL },
};

/** `{ terms, privacy }` sections for `locale`; unknown locales get English. */
export const getLegalContent = (locale) => LEGAL_CONTENT[locale] ?? LEGAL_CONTENT.en;
