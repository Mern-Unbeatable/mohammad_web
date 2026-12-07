/**
 * Admin settings feature public API.
 *
 * - settingsApi      → HTTP
 * - settingsThunks   → async actions
 * - settingsSlice    → state + sync reducers
 * - settingsDefaults → keys + UI defaults
 */

export { default as adminSettingsReducer } from "./settingsSlice";
export { clearSettingsError, setSettingsDraft, discardSettingsDraft } from "./settingsSlice";
export { fetchAdminSettings, fetchMembershipPlans, saveAdminSetting } from "./settingsThunks";
export * as settingsApi from "./settingsApi";
export {
  SETTINGS_KEYS,
  SUBSCRIPTION_FEATURES,
  DEFAULT_MARKETPLACE_CATEGORIES,
  DEFAULT_GENERAL_CATEGORIES,
} from "./settingsDefaults";
