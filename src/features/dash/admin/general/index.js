/**
 * Admin general feature public API.
 *
 * - generalApi     → HTTP
 * - generalThunks  → async actions
 * - generalSlice   → state + sync reducers
 */

export { default as adminGeneralReducer } from "./generalSlice";
export {
  clearGeneralError,
  clearSelectedPost,
  setListCategory,
  setListPage,
  replaceListCategory,
} from "./generalSlice";
export {
  fetchGeneralPosts,
  fetchGeneralPostDetails,
  removeGeneralPost,
} from "./generalThunks";
export {
  GENERAL_CATEGORY_OPTIONS,
  categoryToApi,
  toGeneralPostModel,
} from "./generalMappers";
export * as generalApi from "./generalApi";
