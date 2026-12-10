import { kindToApi, pricingToApi } from '@/features/dash/user/surplus';

/** Client-side filter over the cached My listings rows. */
export const filterMineListings = (
  cards,
  { query = '', kind, pricingType, status } = {},
) => {
  const q = String(query || '').trim().toLowerCase();
  const kindApi = kindToApi(kind);
  const pricingApi = pricingToApi(pricingType);
  const statusFilter = status || '';

  return (cards || []).filter((listing) => {
    if (statusFilter && listing.status !== statusFilter) return false;
    if (kindApi && listing.kindApi !== kindApi) return false;
    if (pricingApi && listing.pricingTypeApi !== pricingApi) return false;
    if (!q) return true;
    const haystack = [
      listing.title,
      listing.description,
      listing.supplierReference,
      listing.statusLabel,
      listing.kind,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
};
