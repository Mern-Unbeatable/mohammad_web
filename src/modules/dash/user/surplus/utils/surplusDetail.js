import { sellerContactLinks } from '@/features/dash/user/marketplace';
import { editSurplusPath, surplusDetailPath } from '../constant/constants';

export const surplusGalleryImages = (listing) =>
  listing.image ? [listing.image] : listing.imageUrl ? [listing.imageUrl] : [];

/** Owner profile link; null without both ids, since we can't tell whose profile it is. */
export const ownerProfileHref = (ownerId, userId) =>
  !ownerId || !userId ? null : ownerId === userId ? '/profile' : `/contacts/${ownerId}`;

/** Viewer-relative facts about a detail surplus listing model. */
export const surplusViewerState = (listing, userId) => {
  const ownerId = listing.owner?.id || listing.seller?.id;
  const isOwnListing = Boolean(ownerId && ownerId === userId);
  const listingUrl =
    typeof window !== 'undefined' ? `${window.location.origin}${surplusDetailPath(listing.id)}` : '';
  const { emailHref, whatsAppHref } = isOwnListing
    ? { emailHref: null, whatsAppHref: null }
    : sellerContactLinks(listing.owner || listing.seller, listing.title, listingUrl);
  return {
    ownerId,
    sellerId: ownerId,
    isOwnListing,
    canContact: Boolean(ownerId) && !isOwnListing,
    profileHref: ownerProfileHref(ownerId, userId),
    editHref: editSurplusPath(listing.id),
    emailHref,
    whatsAppHref,
  };
};
