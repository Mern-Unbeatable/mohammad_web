import { createSlice } from "@reduxjs/toolkit";
import {
  fetchBlogs,
  fetchLatestBlogs,
  fetchBlogBySlug,
} from "./blogsThunks";

const initialState = {
  blogs: [],
  blogsMeta: { page: 1, pageSize: 8, total: 0, totalPages: 1 },
  latestBlogs: [],
  selectedBlog: null,
  /** Slug last requested for detail — used when the payload omits `slug`. */
  selectedSlug: null,
  /** Hub search + page kept in the store so leaving /blogs and coming back restores them. */
  hubQuery: "",
  hubPage: 1,
  blogsLoading: false,
  latestLoading: false,
  selectedBlogLoading: false,
  error: null,
};

const blogsSlice = createSlice({
  name: "userBlogs",
  initialState,
  reducers: {
    clearBlogsError: (state) => {
      state.error = null;
    },
    clearSelectedBlog: (state) => {
      state.selectedBlog = null;
      state.selectedSlug = null;
    },
    setHubQuery: (state, action) => {
      state.hubQuery = action.payload ?? "";
    },
    setHubPage: (state, action) => {
      state.hubPage = Math.max(1, Number(action.payload) || 1);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBlogs.pending, (state) => {
        state.blogsLoading = true;
        state.error = null;
      })
      .addCase(fetchBlogs.fulfilled, (state, action) => {
        state.blogsLoading = false;
        state.blogs = action.payload.data;
        state.blogsMeta = action.payload.meta;
      })
      .addCase(fetchBlogs.rejected, (state, action) => {
        state.blogsLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchLatestBlogs.pending, (state) => {
        state.latestLoading = true;
      })
      .addCase(fetchLatestBlogs.fulfilled, (state, action) => {
        state.latestLoading = false;
        state.latestBlogs = action.payload.data;
      })
      .addCase(fetchLatestBlogs.rejected, (state) => {
        // Popular rail is optional — don't block / replace the article error.
        state.latestLoading = false;
      })
      .addCase(fetchBlogBySlug.pending, (state, action) => {
        const slug = action.meta.arg;
        state.selectedBlogLoading = true;
        state.error = null;
        // Keep the open article while the same slug reloads; clear only on a switch.
        if (state.selectedSlug !== slug) {
          state.selectedBlog = null;
          state.selectedSlug = slug;
        }
      })
      .addCase(fetchBlogBySlug.fulfilled, (state, action) => {
        state.selectedBlogLoading = false;
        state.selectedSlug = action.meta.arg;
        state.selectedBlog = action.payload;
      })
      .addCase(fetchBlogBySlug.rejected, (state, action) => {
        state.selectedBlogLoading = false;
        if (state.selectedSlug === action.meta.arg) {
          state.selectedBlog = null;
        }
        state.error = action.payload;
      });
  },
});

export const {
  clearBlogsError,
  clearSelectedBlog,
  setHubQuery,
  setHubPage,
} = blogsSlice.actions;
export default blogsSlice.reducer;
