import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  DEFAULT_GENERAL_CATEGORIES,
  DEFAULT_MARKETPLACE_CATEGORIES,
  SETTINGS_KEYS,
  discardSettingsDraft,
  saveAdminSetting,
  setSettingsDraft,
} from "@/features/dash/admin/settings";
import {
  addUniqueCategory,
  isDuplicateCategory,
  sameList,
  tiersChanged,
  toTierForm,
  toTierPayload,
} from "../utils/settingsForm";
import { MESSAGES } from "../constant/constants";

/**
 * Editable list. The saved copy is `savedList` (from the store's settings); edits are kept as a
 * draft in the store, so they survive leaving the page, and `dirty` is whether they differ.
 */
const useCategoryList = (key, savedList, successMessage, save, savingKey) => {
  const dispatch = useDispatch();
  const stored = useSelector((state) => state.adminSettings.drafts[key]);
  const items = Array.isArray(stored) ? stored : savedList;
  const [draft, setDraft] = useState("");

  const setItems = (next) => dispatch(setSettingsDraft({ key, value: next }));

  return {
    items,
    draft,
    setDraft,
    duplicate: isDuplicateCategory(items, draft),
    dirty: !sameList(items, savedList),
    add: () => {
      if (!draft.trim() || isDuplicateCategory(items, draft)) return;
      setItems(addUniqueCategory(items, draft));
      setDraft("");
    },
    remove: (category) => setItems(items.filter((item) => item !== category)),
    reset: () => {
      dispatch(discardSettingsDraft(key));
      setDraft("");
    },
    saving: savingKey === key,
    // A successful save clears the draft in the store.
    save: () => save(key, items, successMessage),
  };
};

const listOr = (value, fallback) => (Array.isArray(value) ? value : fallback);

/**
 * Editable view of the loaded settings: sponsored tiers and both category lists, each saved on
 * its own, with `dirty` and `reset` per section. Saved values come from the store's settings and
 * unsaved edits are drafts in the store. Membership prices are not editable here (they come from Stripe).
 */
export const useSettingsForm = (settings) => {
  const dispatch = useDispatch();
  const savingKey = useSelector((state) => state.adminSettings.savingKey);
  const storedTiers = useSelector(
    (state) => state.adminSettings.drafts[SETTINGS_KEYS.sponsored],
  );

  const savedTiers = toTierForm(settings[SETTINGS_KEYS.sponsored]);
  const sponsoredTiers = Array.isArray(storedTiers) ? storedTiers : savedTiers;

  const saveSetting = async (key, value, successMessage) => {
    const result = await dispatch(saveAdminSetting({ key, value }));
    if (!saveAdminSetting.fulfilled.match(result)) return null;
    toast.success(successMessage);
    return result.payload.value;
  };

  const marketplace = useCategoryList(
    SETTINGS_KEYS.marketplaceCategories,
    listOr(settings[SETTINGS_KEYS.marketplaceCategories], DEFAULT_MARKETPLACE_CATEGORIES),
    MESSAGES.MARKETPLACE_SAVED,
    saveSetting,
    savingKey,
  );
  const general = useCategoryList(
    SETTINGS_KEYS.generalCategories,
    listOr(settings[SETTINGS_KEYS.generalCategories], DEFAULT_GENERAL_CATEGORIES),
    MESSAGES.GENERAL_SAVED,
    saveSetting,
    savingKey,
  );

  const saveSponsored = async () => {
    const { tiers, invalid } = toTierPayload(sponsoredTiers);
    if (invalid) {
      toast.error(MESSAGES.invalidTier(invalid.label));
      return;
    }
    await saveSetting(SETTINGS_KEYS.sponsored, tiers, MESSAGES.SPONSORED_SAVED);
  };

  const setTierPrice = (tierId, price) =>
    dispatch(
      setSettingsDraft({
        key: SETTINGS_KEYS.sponsored,
        value: sponsoredTiers.map((item) => (item.id === tierId ? { ...item, price } : item)),
      }),
    );

  return {
    sponsored: {
      tiers: sponsoredTiers,
      setTierPrice,
      dirty: tiersChanged(sponsoredTiers, savedTiers),
      reset: () => dispatch(discardSettingsDraft(SETTINGS_KEYS.sponsored)),
      saving: savingKey === SETTINGS_KEYS.sponsored,
      save: saveSponsored,
    },
    marketplace,
    general,
  };
};
