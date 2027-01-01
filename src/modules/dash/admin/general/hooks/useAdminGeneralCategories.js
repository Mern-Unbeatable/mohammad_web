import { DEFAULT_GENERAL_CATEGORIES, SETTINGS_KEYS } from "@/features/dash/admin/settings";
import { useAdminCategoryList } from "@/modules/dash/admin/settings/hooks/useAdminCategoryList";

/** Saved general categories for the admin filter row, persisted with the settings API. */
export const useAdminGeneralCategories = () =>
  useAdminCategoryList(SETTINGS_KEYS.generalCategories, DEFAULT_GENERAL_CATEGORIES);
