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
  { value: "", label: "Select One" },
  {
    value: "laboratory",
    label: "Laboratory — For laboratories and laboratory professionals",
  },
  {
    value: "hospital",
    label: "Hospital — For hospitals and healthcare organizations",
  },
  {
    value: "clinic",
    label: "Clinic — For clinics and healthcare professionals",
  },
  {
    value: "supplier",
    label:
      "Supplier — For laboratory equipment, products, and services suppliers",
  },
  {
    value: "professional",
    label:
      "Professional — For individual professionals in the laboratory industry",
  },
  { value: "other", label: "Other — If none of the above describes you" },
];

export const COUNTRIES = [
  "Belgium",
  "France",
  "Germany",
  "Netherlands",
  "United Kingdom",
  "United States",
];
