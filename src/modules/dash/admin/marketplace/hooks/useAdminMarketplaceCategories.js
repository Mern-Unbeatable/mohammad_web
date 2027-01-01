import {
  DEFAULT_MARKETPLACE_CATEGORIES,
  SETTINGS_KEYS,
} from "@/features/dash/admin/settings";
import { useAdminCategoryList } from "@/modules/dash/admin/settings/hooks/useAdminCategoryList";

/** Saved marketplace categories for the admin filter row, persisted with the settings API. */
export const useAdminMarketplaceCategories = () =>
  useAdminCategoryList(SETTINGS_KEYS.marketplaceCategories, DEFAULT_MARKETPLACE_CATEGORIES);
