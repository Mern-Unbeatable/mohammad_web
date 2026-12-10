/** Marketplace base route per role; suppliers have no marketplace pages. */
export const MARKETPLACE_BASE_PATHS = Object.freeze({
  USER: '/marketplace',
  ADMIN: '/admin/marketplace',
});

export const SURPLUS_BASE_PATHS = Object.freeze({
  USER: '/surplus',
  ADMIN: '/admin/surplus',
});

/** Listing detail route for `role`, or null when that role has no marketplace. */
export function marketplaceListingPath(role, listingId) {
  const base = MARKETPLACE_BASE_PATHS[String(role || '').toUpperCase()];
  return base && listingId ? `${base}/${encodeURIComponent(listingId)}` : null;
}

/** Surplus listing detail route for `role`, or null when unavailable. */
export function surplusListingPath(role, listingId) {
  const base = SURPLUS_BASE_PATHS[String(role || '').toUpperCase()];
  return base && listingId ? `${base}/${encodeURIComponent(listingId)}` : null;
}
