import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { toast } from 'react-hot-toast';
import { toChatListingModel } from '@/features/messages';
import { marketplaceApi } from '@/features/dash/user/marketplace';
import { surplusApi } from '@/features/dash/user/surplus';
import {
  CHAT_LISTING_PARAM,
  CHAT_SURPLUS_LISTING_PARAM,
  CHAT_SECTIONS,
} from '@/features/messages/chatPaths';
import { LISTING_UNAVAILABLE_MESSAGE } from '../constant/constants';
import { isListingUnavailable } from '../utils/chatListing';
import { messagesErrorText } from '../utils/messagesText';

/**
 * `?listing=<id>` or `?surplus=<id>` on a direct chat preloads that listing
 * into the composer. Unavailable listings are toasted and the param is dropped.
 */
export function useListingDraft({ section, targetId, currentUserId }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const listingParam =
    section === CHAT_SECTIONS.DIRECT && targetId
      ? searchParams.get(CHAT_LISTING_PARAM)
      : null;
  const surplusParam =
    section === CHAT_SECTIONS.DIRECT && targetId
      ? searchParams.get(CHAT_SURPLUS_LISTING_PARAM)
      : null;
  const activeParam = surplusParam || listingParam;
  const source = surplusParam ? 'surplus' : listingParam ? 'marketplace' : null;
  const [loadedListing, setLoadedListing] = useState(null);

  const dropListingParam = useCallback(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete(CHAT_LISTING_PARAM);
        next.delete(CHAT_SURPLUS_LISTING_PARAM);
        return next;
      },
      { replace: true },
    );
  }, [setSearchParams]);

  useEffect(() => {
    if (!activeParam || !source) return undefined;
    let cancelled = false;
    const loader =
      source === 'surplus'
        ? surplusApi.getListingById(activeParam)
        : marketplaceApi.getListingById(activeParam);

    loader
      .then((listing) => {
        if (cancelled) return;
        if (isListingUnavailable(listing, currentUserId)) {
          toast.error(messagesErrorText(LISTING_UNAVAILABLE_MESSAGE));
          dropListingParam();
          return;
        }
        setLoadedListing({
          id: activeParam,
          listing: {
            ...listing,
            source,
            image: listing.image || listing.imageUrl || listing.images?.[0],
          },
        });
      })
      .catch((err) => {
        if (cancelled) return;
        const api = source === 'surplus' ? surplusApi : marketplaceApi;
        toast.error(messagesErrorText(api.getApiErrorMessage(err, LISTING_UNAVAILABLE_MESSAGE)));
        dropListingParam();
      });
    return () => {
      cancelled = true;
    };
  }, [activeParam, source, currentUserId, dropListingParam]);

  const pendingListing = useMemo(() => {
    if (!activeParam) return null;
    if (loadedListing?.id !== activeParam) return { id: activeParam, loading: true };
    return toChatListingModel(loadedListing.listing);
  }, [activeParam, loadedListing]);

  return { pendingListing, dropListingParam, pendingListingSource: source };
}
