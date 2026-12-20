/** Keep in sync with `server/src/modules/auth/auth.validators.ts` registerSchema. */
export const FIELD_LIMITS = Object.freeze({
  firstName: 80,
  lastName: 80,
  jobTitle: 120,
  company: 160,
  phone: 40,
  city: 80,
  professionalInfo: 2000,
});

export const PROFILE_OPTIONS = [
  { value: "", labelKey: "auth.register.profileOptions.select" },
  { value: "laboratory", labelKey: "auth.register.profileOptions.laboratory" },
  { value: "hospital", labelKey: "auth.register.profileOptions.hospital" },
  { value: "clinic", labelKey: "auth.register.profileOptions.clinic" },
  { value: "supplier", labelKey: "auth.register.profileOptions.supplier" },
  { value: "professional", labelKey: "auth.register.profileOptions.professional" },
  { value: "other", labelKey: "auth.register.profileOptions.other" },
];

/** `value` is the English name the API stores; only the label is localized. */
export const COUNTRY_OPTIONS = [
  { value: "Belgium", labelKey: "auth.register.countries.belgium" },
  { value: "France", labelKey: "auth.register.countries.france" },
  { value: "Germany", labelKey: "auth.register.countries.germany" },
  { value: "Netherlands", labelKey: "auth.register.countries.netherlands" },
  { value: "United Kingdom", labelKey: "auth.register.countries.unitedKingdom" },
  { value: "United States", labelKey: "auth.register.countries.unitedStates" },
];

export const COUNTRIES = COUNTRY_OPTIONS.map(({ value }) => value);
