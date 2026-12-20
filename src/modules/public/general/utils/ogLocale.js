const OG_LOCALES = { en: 'en_GB', fr: 'fr_BE', nl: 'nl_BE' };

/** Open Graph locale (`en_GB` / `fr_BE` / `nl_BE`) for a UI locale; English when unknown. */
export const ogLocaleFor = (locale) => OG_LOCALES[locale] || OG_LOCALES.en;
