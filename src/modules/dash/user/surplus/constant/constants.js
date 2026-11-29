import { GRID_PAGE_SIZE } from '@/shared/hooks/usePaginatedList';

export const SURPLUS_PATH = '/surplus';
export const MY_SURPLUS_PATH = `${SURPLUS_PATH}/my-listings`;
export const CREATE_SURPLUS_PATH = `${SURPLUS_PATH}/create`;
export const surplusDetailPath = (id) => `${SURPLUS_PATH}/${id}`;
export const editSurplusPath = (id) => `${SURPLUS_PATH}/${id}/edit`;

export const SURPLUS_VIEW = { BROWSE: 'browse', MINE: 'mine' };

export const LISTINGS_PAGE_SIZE = GRID_PAGE_SIZE;
/** My listings load a single, larger page with no pagination. */
export const PERSONAL_LISTINGS_PAGE_SIZE = GRID_PAGE_SIZE * 3;
export const LISTINGS_GRID_CLASS =
  'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

export const SEARCH_DEBOUNCE_MS = 350;

export const TITLE_MAX_LENGTH = 200;
export const DESCRIPTION_MAX_LENGTH = 5000;
export const MIN_QUANTITY = 1;

export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,image/gif';
export const IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
export const MAX_PHOTOS = 1;
export const MAX_FILE_MB = 10;
export const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;

export const SURPLUS_STATUS_OPTIONS = [
  { label: 'All', value: '' },
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Expired', value: 'EXPIRED' },
  { label: 'Fulfilled', value: 'FULFILLED' },
  { label: 'Removed', value: 'REMOVED' },
];

export const SUBSCRIPTION_REQUIRED_CODE = 'SUBSCRIPTION_REQUIRED';
export const SUBSCRIPTION_PATH = '/subscription';
