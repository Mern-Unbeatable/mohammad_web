/**
 * Admin surplus feature public API.
 *
 * - surplusApi     → HTTP
 * - surplusThunks  → async actions
 * - surplusSlice   → state + sync reducers
 */

export { default as adminSurplusReducer } from "./surplusSlice";
export {
  clearSurplusError,
  clearSelectedListing,
} from "./surplusSlice";
export {
  fetchListingsList,
  fetchListingDetails,
  removeListing,
} from "./surplusThunks";
export {
  SURPLUS_KIND_OPTIONS,
  SURPLUS_PRICING_OPTIONS,
  kindToApi,
  pricingToApi,
  toSurplusCardModel,
} from "./surplusMappers";
export * as surplusApi from "./surplusApi";
