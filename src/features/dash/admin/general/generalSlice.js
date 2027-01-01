import { createSlice } from "@reduxjs/toolkit";
import {
  fetchGeneralPosts,
  fetchGeneralPostDetails,
  removeGeneralPost,
} from "./generalThunks";

const initialState = {
  posts: [],
  postsMeta: { page: 1, pageSize: 8, total: 0, totalPages: 1 },
  postsQuery: null,
  category: "All",
  page: 1,
  selectedPost: null,
  postsLoading: false,
  selectedPostLoading: false,
  deleting: false,
  error: null,
};

const generalSlice = createSlice({
  name: "adminGeneral",
  initialState,
  reducers: {
    clearGeneralError: (state) => {
      state.error = null;
    },
    clearSelectedPost: (state) => {
      state.selectedPost = null;
    },
    setListCategory: (state, action) => {
      state.category = action.payload;
      state.page = 1;
    },
    setListPage: (state, action) => {
      state.page = action.payload;
    },
    replaceListCategory: (state, action) => {
      const { from, to } = action.payload || {};
      if (state.category === from) state.category = to;
      state.page = 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGeneralPosts.pending, (state) => {
        state.postsLoading = true;
        state.error = null;
      })
      .addCase(fetchGeneralPosts.fulfilled, (state, action) => {
        state.postsLoading = false;
        state.posts = action.payload.data;
        state.postsMeta = action.payload.meta;
        state.postsQuery = JSON.stringify(action.meta.arg || {});
      })
      .addCase(fetchGeneralPosts.rejected, (state, action) => {
        state.postsLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchGeneralPostDetails.pending, (state) => {
        state.selectedPostLoading = true;
        state.error = null;
      })
      .addCase(fetchGeneralPostDetails.fulfilled, (state, action) => {
        state.selectedPostLoading = false;
        state.selectedPost = action.payload;
      })
      .addCase(fetchGeneralPostDetails.rejected, (state, action) => {
        state.selectedPostLoading = false;
        state.error = action.payload;
      })
      .addCase(removeGeneralPost.pending, (state) => {
        state.deleting = true;
        state.error = null;
      })
      .addCase(removeGeneralPost.fulfilled, (state, action) => {
        state.deleting = false;
        const { postId } = action.payload;
        state.posts = state.posts.filter((post) => post.id !== postId);
        if (state.selectedPost?.id === postId) {
          state.selectedPost = null;
        }
      })
      .addCase(removeGeneralPost.rejected, (state, action) => {
        state.deleting = false;
        state.error = action.payload;
      });
  },
});

export const {
  clearGeneralError,
  clearSelectedPost,
  setListCategory,
  setListPage,
  replaceListCategory,
} = generalSlice.actions;
export default generalSlice.reducer;
