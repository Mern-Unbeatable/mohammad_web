import {
  kindFromApi,
  kindToApi,
  pricingFromApi,
  pricingToApi,
} from '@/features/dash/user/surplus';
import { currentUser } from '@/modules/dash/user/data/dashboard';
import {
  DESCRIPTION_MAX_LENGTH,
  MIN_QUANTITY,
  TITLE_MAX_LENGTH,
} from '../constant/constants';

const REFERENCE_MAX_LENGTH = 100;

export const emptySurplusForm = () => ({
  supplierReference: '',
  kind: 'Offering',
  title: '',
  description: '',
  quantity: '1',
  expiresAt: '',
  pricingType: 'Free',
  price: '',
});

/** YYYY-MM-DD for `<input type="date">` from an ISO string. */
export const toDateInputValue = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

/** Form values for editing an API surplus listing. */
export const surplusToForm = (listing) => ({
  supplierReference: listing.supplierReference || '',
  kind: kindFromApi(listing.kind),
  title: listing.title || '',
  description: listing.description || '',
  quantity: listing.quantity != null ? String(listing.quantity) : '1',
  expiresAt: toDateInputValue(listing.expiresAt),
  pricingType: pricingFromApi(listing.pricingType),
  price: listing.price != null && listing.price !== '' ? String(listing.price) : '',
});

/** Owner line shown on the form, from the profile or auth user with demo fallbacks. */
export const surplusOwner = (sourceUser) => {
  const profile = sourceUser?.profile || {};
  return {
    name:
      profile.name ||
      [profile.firstName, profile.lastName].filter(Boolean).join(' ') ||
      sourceUser?.email ||
      currentUser.name,
    company: profile.company || currentUser.company,
    location: profile.location || profile.country || currentUser.location || '',
  };
};

/**
 * Validates the form and maps it to API fields.
 * Returns `{ error }` with the first problem, or `{ values }`.
 */
export const validateSurplusForm = (form) => {
  const supplierReference = String(form.supplierReference || '').trim();
  const title = form.title.trim();
  const description = form.description.trim();
  const kind = kindToApi(form.kind);
  const pricingType = pricingToApi(form.pricingType);
  const quantity = Number(form.quantity);
  const price = form.price === '' || form.price == null ? null : Number(form.price);

  if (!supplierReference) return { error: 'Supplier reference is required' };
  if (supplierReference.length > REFERENCE_MAX_LENGTH) {
    return {
      error: `Supplier reference must be ${REFERENCE_MAX_LENGTH} characters or less`,
    };
  }
  if (!kind) return { error: 'Please select Offering or Looking For' };
  if (!title) return { error: 'Product name is required' };
  if (title.length > TITLE_MAX_LENGTH) {
    return { error: `Product name must be ${TITLE_MAX_LENGTH} characters or less` };
  }
  if (description.length > DESCRIPTION_MAX_LENGTH) {
    return { error: `Description must be ${DESCRIPTION_MAX_LENGTH} characters or less` };
  }
  if (!Number.isFinite(quantity) || quantity < MIN_QUANTITY || !Number.isInteger(quantity)) {
    return { error: 'Quantity must be a whole number of at least 1' };
  }
  if (!pricingType) return { error: 'Please select Free or Paid' };

  if (kind === 'OFFERING' && !form.expiresAt) {
    return { error: 'Expiry date is required for offerings' };
  }

  if (form.expiresAt) {
    const expires = new Date(`${form.expiresAt}T00:00:00.000Z`);
    if (Number.isNaN(expires.getTime())) {
      return { error: 'Please enter a valid expiry date' };
    }
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    if (expires < today) {
      return { error: 'Expiry date must be today or in the future' };
    }
  }

  if (pricingType === 'PAID') {
    if (price == null || !Number.isFinite(price) || price <= 0) {
      return { error: 'Please enter a valid price greater than 0' };
    }
  }

  const values = {
    supplierReference,
    kind,
    title,
    description: description || undefined,
    quantity,
    pricingType,
  };

  if (form.expiresAt) {
    values.expiresAt = new Date(`${form.expiresAt}T00:00:00.000Z`).toISOString();
  } else if (kind === 'LOOKING_FOR') {
    values.expiresAt = null;
  }

  if (pricingType === 'PAID') {
    values.price = price;
  } else {
    values.price = null;
  }

  return { values };
};

export const surplusSubmitLabel = ({ saving, isEdit }) => {
  if (saving) return isEdit ? 'Saving…' : 'Publishing…';
  return isEdit ? 'Save changes' : 'Publish listing';
};
