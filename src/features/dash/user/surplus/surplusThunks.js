import { createAsyncThunk } from "@reduxjs/toolkit";
import * as surplusApi from "./surplusApi";

/**
 * User surplus async thunks — orchestration only; HTTP in surplusApi.
 */

export const fetchListings = createAsyncThunk(
  "userSurplus/fetchListings",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await surplusApi.getListingsList(params);
    } catch (err) {
      return rejectWithValue(
        surplusApi.getApiErrorMessage(err, "Failed to load surplus listings"),
      );
    }
  },
);

const MINE_CACHE_PAGE_SIZE = 100;

/** Load all owned listings into the Redux mine cache (paginated until complete). */
export const fetchMineListingsCache = createAsyncThunk(
  "userSurplus/fetchMineListingsCache",
  async (_, { rejectWithValue }) => {
    try {
      let page = 1;
      let data = [];
      for (;;) {
        const result = await surplusApi.getListingsList({
          mine: true,
          page,
          pageSize: MINE_CACHE_PAGE_SIZE,
        });
        data = data.concat(result.data || []);
        const totalPages = Math.max(1, result.meta?.totalPages || 1);
        if (page >= totalPages) break;
        page += 1;
        if (page > 50) break;
      }
      return {
        data,
        meta: {
          page: 1,
          pageSize: MINE_CACHE_PAGE_SIZE,
          total: data.length,
          totalPages: 1,
        },
      };
    } catch (err) {
      return rejectWithValue(
        surplusApi.getApiErrorMessage(err, "Failed to load surplus listings"),
      );
    }
  },
);

/** Load soft-deleted (REMOVED) listings into the trash cache once. */
export const fetchTrashListingsCache = createAsyncThunk(
  "userSurplus/fetchTrashListingsCache",
  async (_, { rejectWithValue }) => {
    try {
      let page = 1;
      let data = [];
      for (;;) {
        const result = await surplusApi.getListingsList({
          mine: true,
          status: "REMOVED",
          page,
          pageSize: MINE_CACHE_PAGE_SIZE,
        });
        data = data.concat(result.data || []);
        const totalPages = Math.max(1, result.meta?.totalPages || 1);
        if (page >= totalPages) break;
        page += 1;
        if (page > 50) break;
      }
      return { data };
    } catch (err) {
      return rejectWithValue(
        surplusApi.getApiErrorMessage(err, "Failed to load trash"),
      );
    }
  },
);

/** Permanently delete one or more trashed listings. */
export const purgeListings = createAsyncThunk(
  "userSurplus/purgeListings",
  async (listingIds, { rejectWithValue }) => {
    const ids = Array.isArray(listingIds) ? listingIds : [listingIds];
    const succeeded = [];
    const failed = [];
    await Promise.all(
      ids.map(async (id) => {
        try {
          await surplusApi.purgeListing(id);
          succeeded.push(id);
        } catch {
          failed.push(id);
        }
      }),
    );
    if (!succeeded.length) {
      return rejectWithValue("Failed to delete permanently");
    }
    return { succeeded, failed };
  },
);

export const fetchListingDetails = createAsyncThunk(
  "userSurplus/fetchListingDetails",
  async (listingId, { rejectWithValue }) => {
    try {
      return await surplusApi.getListingById(listingId);
    } catch (err) {
      return rejectWithValue(
        surplusApi.getApiErrorMessage(err, "Failed to load surplus listing"),
      );
    }
  },
);

export const createListing = createAsyncThunk(
  "userSurplus/createListing",
  async (payload, { rejectWithValue }) => {
    try {
      return await surplusApi.createListing(payload);
    } catch (err) {
      return rejectWithValue({
        message: surplusApi.getApiErrorMessage(err, "Failed to create surplus listing"),
        code: err?.code || null,
        status: err?.status || null,
      });
    }
  },
);

export const updateListing = createAsyncThunk(
  "userSurplus/updateListing",
  async ({ listingId, payload }, { rejectWithValue }) => {
    try {
      return await surplusApi.updateListing(listingId, payload);
    } catch (err) {
      return rejectWithValue({
        message: surplusApi.getApiErrorMessage(err, "Failed to update surplus listing"),
        code: err?.code || null,
        status: err?.status || null,
      });
    }
  },
);

export const removeListing = createAsyncThunk(
  "userSurplus/removeListing",
  async (listingId, { rejectWithValue }) => {
    try {
      return await surplusApi.deleteListing(listingId);
    } catch (err) {
      return rejectWithValue(
        surplusApi.getApiErrorMessage(err, "Failed to remove surplus listing"),
      );
    }
  },
);

export const toggleSaveListing = createAsyncThunk(
  "userSurplus/toggleSaveListing",
  async (listingId, { rejectWithValue }) => {
    try {
      return await surplusApi.toggleSaveListing(listingId);
    } catch (err) {
      return rejectWithValue(
        surplusApi.getApiErrorMessage(err, "Failed to update saved surplus listing"),
      );
    }
  },
);

export const enquireListing = createAsyncThunk(
  "userSurplus/enquireListing",
  async ({ listingId, message }, { rejectWithValue }) => {
    try {
      const data = await surplusApi.enquireListing(listingId, message);
      return { listingId, data };
    } catch (err) {
      return rejectWithValue(
        surplusApi.getApiErrorMessage(err, "Failed to send enquiry"),
      );
    }
  },
);
