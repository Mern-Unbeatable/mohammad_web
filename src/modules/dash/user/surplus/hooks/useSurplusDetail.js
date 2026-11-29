import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router';
import { toast } from 'react-hot-toast';
import {
  fetchListingDetails,
  clearSurplusError,
  clearSelectedListing,
  toSurplusDetailModel,
} from '@/features/dash/user/surplus';
import { useAuth } from '@/modules/auth';
import { CHAT_BASE_PATHS } from '@/features/messages/chatPaths';
import { useStartConversation } from '@/modules/messages';
import { surplusGalleryImages, surplusViewerState } from '../utils/surplusDetail';
import { useToggleSaveListing } from './useToggleSaveListing';

export const useSurplusDetail = () => {
  const { listingId } = useParams();
  const dispatch = useDispatch();
  const startConversation = useStartConversation(CHAT_BASE_PATHS.USER);
  const toggleSave = useToggleSaveListing();
  const { user } = useAuth();
  const { selectedListing, selectedListingLoading, error } = useSelector(
    (state) => state.userSurplus,
  );

  const imageKey = `${listingId}:${selectedListing?.id}`;
  const [gallery, setGallery] = useState({ key: imageKey, index: 0 });
  const activeImage = gallery.key === imageKey ? gallery.index : 0;
  const setActiveImage = useCallback(
    (index) => setGallery({ key: imageKey, index }),
    [imageKey],
  );

  const [contactListingId, setContactListingId] = useState(null);
  const closeContact = useCallback(() => setContactListingId(null), []);

  useEffect(() => {
    dispatch(clearSurplusError());
    dispatch(clearSelectedListing());
    if (listingId) dispatch(fetchListingDetails(listingId));
    return () => {
      dispatch(clearSelectedListing());
    };
  }, [dispatch, listingId]);

  useEffect(() => {
    if (error && !selectedListingLoading) toast.error(error);
  }, [error, selectedListingLoading]);

  const listing = selectedListing ? toSurplusDetailModel(selectedListing) : null;
  const viewer = listing ? surplusViewerState(listing, user?.id) : null;

  return {
    loading: selectedListingLoading && !selectedListing,
    listing,
    viewer,
    images: listing ? surplusGalleryImages(listing) : [],
    saved: Boolean(listing?.isSaved),
    toggleSave: () => toggleSave(listing.id),
    activeImage,
    setActiveImage,
    contactOpen: Boolean(listing) && contactListingId === listing.id && viewer.canContact,
    openContact: () => setContactListingId(listing.id),
    closeContact,
    sendMessage: (message) =>
      startConversation({
        recipientId: viewer.ownerId,
        message,
        surplusListingId: listing.id,
      }),
  };
};
