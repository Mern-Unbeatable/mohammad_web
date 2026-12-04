import { createSlice } from "@reduxjs/toolkit";
import {
  fetchListings,
  fetchMineListingsCache,
  fetchTrashListingsCache,
  purgeListings,
  fetchListingDetails,
  createListing,
  updateListing,
  removeListing,
  toggleSaveListing,
  enquireListing,
} from "./surplusThunks";

const emptyMeta = { page: 1, pageSize: 8, total: 0, totalPages: 1 };

const initialState = {
  /** Public browse — always refetched; not shared with My listings. */
  browseListings: [],
  browseMeta: { ...emptyMeta },
  browseLoading: false,
  browseRequestId: null,
  browseError: null,

  /** My listings — loaded once, kept in Redux until add/delete/import refresh. */
  mineListings: [],
  mineMeta: { ...emptyMeta },
  mineLoading: false,
  mineLoaded: false,
  mineRequestId: null,
  mineError: null,

  /** Trash (REMOVED) — loaded once on first modal open. */
  trashListings: [],
  trashLoading: false,
  trashLoaded: false,
  trashRequestId: null,
  trashError: null,
  purging: false,

  selectedListing: null,
  selectedListingLoading: false,
  saving: false,
  deleting: false,
  savingId: null,
  enquiring: false,
  error: null,

  /** @deprecated alias kept for any leftover selectors during transition */
  listings: [],
  listingsMeta: { ...emptyMeta },
  listingsLoading: false,
  listingsError: null,
};

const upsertIn = (list, listing) => {
  if (!listing?.id) return list || [];
  const rows = list || [];
  const index = rows.findIndex((row) => row.id === listing.id);
  if (index >= 0) {
    const next = rows.slice();
    next[index] = listing;
    return next;
  }
  return [listing, ...rows];
};

const removeFrom = (list, listingId) =>
  (list || []).filter((item) => item.id !== listingId);

const syncLegacyAliases = (state) => {
  // Keep legacy fields pointing at browse so old selectors don't crash.
  state.listings = state.browseListings;
  state.listingsMeta = state.browseMeta;
  state.listingsLoading = state.browseLoading;
  state.listingsError = state.browseError;
};

const surplusSlice = createSlice({
  name: "userSurplus",
  initialState,
  reducers: {
    clearSurplusError: (state) => {
      state.error = null;
      state.browseError = null;
      state.mineError = null;
    },
    clearSelectedListing: (state) => {
      state.selectedListing = null;
    },
    /** Force My listings to reload from the API (import, manual retry). */
    invalidateMineListings: (state) => {
      state.mineLoaded = false;
      state.mineListings = [];
      state.mineMeta = { ...emptyMeta };
      state.mineError = null;
    },
    invalidateTrashListings: (state) => {
      state.trashLoaded = false;
      state.trashListings = [];
      state.trashError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchListings.pending, (state, action) => {
        // Browse only — never touch the mine cache.
        if (action.meta.arg?.mine) return;
        state.browseLoading = true;
        state.browseRequestId = action.meta.requestId;
        state.browseError = null;
        state.error = null;
        state.browseListings = [];
        state.browseMeta = { ...emptyMeta };
        syncLegacyAliases(state);
      })
      .addCase(fetchListings.fulfilled, (state, action) => {
        if (action.meta.arg?.mine) return;
        if (action.meta.requestId !== state.browseRequestId) return;
        state.browseLoading = false;
        state.browseListings = action.payload.data || [];
        state.browseMeta = action.payload.meta || { ...emptyMeta };
        syncLegacyAliases(state);
      })
      .addCase(fetchListings.rejected, (state, action) => {
        if (action.meta.arg?.mine) return;
        if (action.meta.requestId !== state.browseRequestId) return;
        state.browseLoading = false;
        state.browseError =
          action.payload || "Failed to load surplus listings";
        state.error = action.payload;
        syncLegacyAliases(state);
      })

      .addCase(fetchMineListingsCache.pending, (state, action) => {
        state.mineLoading = true;
        state.mineRequestId = action.meta.requestId;
        state.mineError = null;
        state.error = null;
      })
      .addCase(fetchMineListingsCache.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.mineRequestId) return;
        state.mineLoading = false;
        state.mineLoaded = true;
        state.mineListings = action.payload.data || [];
        state.mineMeta = {
          ...emptyMeta,
          total: state.mineListings.length,
          totalPages: 1,
        };
      })
      .addCase(fetchMineListingsCache.rejected, (state, action) => {
        if (action.meta.requestId !== state.mineRequestId) return;
        state.mineLoading = false;
        state.mineError =
          action.payload || "Failed to load surplus listings";
        state.error = action.payload;
      })

      .addCase(fetchTrashListingsCache.pending, (state, action) => {
        state.trashLoading = true;
        state.trashRequestId = action.meta.requestId;
        state.trashError = null;
      })
      .addCase(fetchTrashListingsCache.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.trashRequestId) return;
        state.trashLoading = false;
        state.trashLoaded = true;
        state.trashListings = action.payload.data || [];
      })
      .addCase(fetchTrashListingsCache.rejected, (state, action) => {
        if (action.meta.requestId !== state.trashRequestId) return;
        state.trashLoading = false;
        state.trashError = action.payload || "Failed to load trash";
        state.error = action.payload;
      })

      .addCase(purgeListings.pending, (state) => {
        state.purging = true;
      })
      .addCase(purgeListings.fulfilled, (state, action) => {
        state.purging = false;
        const removed = new Set(action.payload?.succeeded || []);
        state.trashListings = state.trashListings.filter(
          (row) => !removed.has(row.id),
        );
      })
      .addCase(purgeListings.rejected, (state, action) => {
        state.purging = false;
        state.error = action.payload;
      })

      .addCase(fetchListingDetails.pending, (state) => {
        state.selectedListingLoading = true;
        state.error = null;
      })
      .addCase(fetchListingDetails.fulfilled, (state, action) => {
        state.selectedListingLoading = false;
        state.selectedListing = action.payload;
      })
      .addCase(fetchListingDetails.rejected, (state, action) => {
        state.selectedListingLoading = false;
        state.error = action.payload;
      })

      .addCase(createListing.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createListing.fulfilled, (state, action) => {
        state.saving = false;
        const listing = action.payload;
        if (!listing?.id) return;
        if (state.mineLoaded || state.mineListings.length > 0) {
          state.mineListings = upsertIn(state.mineListings, listing);
          state.mineLoaded = true;
          state.mineMeta = {
            ...state.mineMeta,
            total: state.mineListings.length,
          };
        }
        if (state.selectedListing?.id === listing.id) {
          state.selectedListing = listing;
        }
      })
      .addCase(createListing.rejected, (state, action) => {
        state.saving = false;
        state.error =
          typeof action.payload === "string"
            ? action.payload
            : action.payload?.message || null;
      })

      .addCase(updateListing.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateListing.fulfilled, (state, action) => {
        state.saving = false;
        const listing = action.payload;
        if (!listing?.id) return;

        if (listing.status === "REMOVED") {
          state.mineListings = removeFrom(state.mineListings, listing.id);
          state.browseListings = removeFrom(state.browseListings, listing.id);
          state.trashListings = upsertIn(state.trashListings, listing);
          if (state.trashListings.length) state.trashLoaded = true;
        } else {
          state.trashListings = removeFrom(state.trashListings, listing.id);
          state.mineListings = upsertIn(state.mineListings, listing);
          state.browseListings = upsertIn(state.browseListings, listing);
          if (state.mineListings.some((row) => row.id === listing.id)) {
            state.mineLoaded = true;
          }
        }
        state.mineMeta = {
          ...state.mineMeta,
          total: state.mineListings.length,
        };
        if (state.selectedListing?.id === listing.id) {
          state.selectedListing = listing;
        }
        syncLegacyAliases(state);
      })
      .addCase(updateListing.rejected, (state, action) => {
        state.saving = false;
        state.error =
          typeof action.payload === "string"
            ? action.payload
            : action.payload?.message || null;
      })

      .addCase(removeListing.pending, (state) => {
        state.deleting = true;
        state.error = null;
      })
      .addCase(removeListing.fulfilled, (state, action) => {
        state.deleting = false;
        const { listingId } = action.payload;
        const fromMine = state.mineListings.find((row) => row.id === listingId);
        state.mineListings = removeFrom(state.mineListings, listingId);
        state.browseListings = removeFrom(state.browseListings, listingId);
        if (fromMine) {
          state.trashListings = upsertIn(state.trashListings, {
            ...fromMine,
            status: "REMOVED",
          });
          state.trashLoaded = true;
        }
        state.mineMeta = {
          ...state.mineMeta,
          total: state.mineListings.length,
        };
        if (state.selectedListing?.id === listingId) {
          state.selectedListing = null;
        }
        syncLegacyAliases(state);
      })
      .addCase(removeListing.rejected, (state, action) => {
        state.deleting = false;
        state.error = action.payload;
      })

      .addCase(toggleSaveListing.pending, (state, action) => {
        state.savingId = action.meta.arg;
        state.error = null;
      })
      .addCase(toggleSaveListing.fulfilled, (state, action) => {
        state.savingId = null;
        const { listingId, isSaved } = action.payload;
        const patch = (item) =>
          item.id === listingId ? { ...item, isSaved, saved: isSaved } : item;
        state.browseListings = state.browseListings.map(patch);
        state.mineListings = state.mineListings.map(patch);
        if (state.selectedListing?.id === listingId) {
          state.selectedListing = {
            ...state.selectedListing,
            isSaved,
            saved: isSaved,
          };
        }
        syncLegacyAliases(state);
      })
      .addCase(toggleSaveListing.rejected, (state, action) => {
        state.savingId = null;
        state.error = action.payload;
      })

      .addCase(enquireListing.pending, (state) => {
        state.enquiring = true;
        state.error = null;
      })
      .addCase(enquireListing.fulfilled, (state) => {
        state.enquiring = false;
      })
      .addCase(enquireListing.rejected, (state, action) => {
        state.enquiring = false;
        state.error = action.payload;
      });
  },
});

export const {
  clearSurplusError,
  clearSelectedListing,
  invalidateMineListings,
  invalidateTrashListings,
} = surplusSlice.actions;
export default surplusSlice.reducer;
