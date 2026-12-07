import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  DEFAULT_GENERAL_CATEGORIES,
  DEFAULT_MARKETPLACE_CATEGORIES,
  SETTINGS_KEYS,
  saveAdminSetting,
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

/** Editable list plus the last saved copy, so the section knows when it has unsaved changes. */
const useCategoryList = (initial, key, successMessage, save, savingKey) => {
  const start = Array.isArray(initial) ? initial : [];
  const [items, setItems] = useState(() => start);
  const [saved, setSaved] = useState(() => start);
  const [draft, setDraft] = useState("");

  return {
    items,
    draft,
    setDraft,
    duplicate: isDuplicateCategory(items, draft),
    dirty: !sameList(items, saved),
    add: () => {
      if (!draft.trim() || isDuplicateCategory(items, draft)) return;
      setItems((prev) => addUniqueCategory(prev, draft));
      setDraft("");
    },
    remove: (category) => setItems((prev) => prev.filter((item) => item !== category)),
    reset: () => {
      setItems(saved);
      setDraft("");
    },
    saving: savingKey === key,
    save: async () => {
      const value = await save(key, items, successMessage);
      if (value) setSaved(Array.isArray(value) ? value : items);
    },
  };
};

/**
 * Editable copy of the loaded settings: sponsored tiers and both category
 * lists, each saved on its own, with `dirty` and `reset` per section. Mount with
 * a key per load. Membership prices are not editable here (they come from Stripe).
 */
export const useSettingsForm = (settings) => {
  const dispatch = useDispatch();
  const savingKey = useSelector((state) => state.adminSettings.savingKey);

  const marketCats = settings[SETTINGS_KEYS.marketplaceCategories];
  const generalCats = settings[SETTINGS_KEYS.generalCategories];

  const [sponsoredTiers, setSponsoredTiers] = useState(() =>
    toTierForm(settings[SETTINGS_KEYS.sponsored]),
  );
  const [savedTiers, setSavedTiers] = useState(() =>
    toTierForm(settings[SETTINGS_KEYS.sponsored]),
  );

  const saveSetting = async (key, value, successMessage) => {
    const result = await dispatch(saveAdminSetting({ key, value }));
    if (!saveAdminSetting.fulfilled.match(result)) return null;
    toast.success(successMessage);
    return result.payload.value;
  };

  const marketplace = useCategoryList(
    Array.isArray(marketCats) ? marketCats : DEFAULT_MARKETPLACE_CATEGORIES,
    SETTINGS_KEYS.marketplaceCategories,
    MESSAGES.MARKETPLACE_SAVED,
    saveSetting,
    savingKey,
  );
  const general = useCategoryList(
    Array.isArray(generalCats) ? generalCats : DEFAULT_GENERAL_CATEGORIES,
    SETTINGS_KEYS.generalCategories,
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
    const saved = await saveSetting(SETTINGS_KEYS.sponsored, tiers, MESSAGES.SPONSORED_SAVED);
    if (saved) {
      const rows = toTierForm(saved);
      setSponsoredTiers(rows);
      setSavedTiers(rows);
    }
  };

  const setTierPrice = (tierId, price) =>
    setSponsoredTiers((prev) =>
      prev.map((item) => (item.id === tierId ? { ...item, price } : item)),
    );

  return {
    sponsored: {
      tiers: sponsoredTiers,
      setTierPrice,
      dirty: tiersChanged(sponsoredTiers, savedTiers),
      reset: () => setSponsoredTiers(savedTiers),
      saving: savingKey === SETTINGS_KEYS.sponsored,
      save: saveSponsored,
    },
    marketplace,
    general,
  };
};
