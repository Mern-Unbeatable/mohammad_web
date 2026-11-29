import { createAsyncThunk } from "@reduxjs/toolkit";
import * as surplusApi from "./surplusApi";

/**
 * Admin surplus async thunks — orchestration only; HTTP in surplusApi.
 */

export const fetchListingsList = createAsyncThunk(
  "adminSurplus/fetchListingsList",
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

export const fetchListingDetails = createAsyncThunk(
  "adminSurplus/fetchListingDetails",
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

export const removeListing = createAsyncThunk(
  "adminSurplus/removeListing",
  async (listingId, { rejectWithValue }) => {
    try {
      return await surplusApi.deleteListing(listingId);
    } catch (err) {
      return rejectWithValue(
        surplusApi.getApiErrorMessage(err, "Failed to delete surplus listing"),
      );
    }
  },
);
