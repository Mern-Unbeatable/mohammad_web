import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { fetchAdminSettings, saveAdminSetting } from "@/features/dash/admin/settings";
import { addUniqueCategory, isDuplicateCategory } from "../utils/settingsForm";

const listOr = (value, fallback) => (Array.isArray(value) ? value : fallback);

/** Saved category list for an admin filter row, persisted with the settings API. */
export const useAdminCategoryList = (key, defaults) => {
  const dispatch = useDispatch();
  const settings = useSelector((state) => state.adminSettings.settings);
  const loaded = useSelector((state) => state.adminSettings.loadedRequestId);
  const saving = useSelector((state) => state.adminSettings.savingKey === key);
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(null);
  const [editDraft, setEditDraft] = useState("");
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    if (!loaded) dispatch(fetchAdminSettings());
  }, [dispatch, loaded]);

  const items = useMemo(() => listOr(settings?.[key], defaults), [settings, key, defaults]);

  const save = async (next, successMessage) => {
    const result = await dispatch(saveAdminSetting({ key, value: next }));
    if (!saveAdminSetting.fulfilled.match(result)) {
      toast.error(result.payload || "Failed to save categories");
      return false;
    }
    toast.success(successMessage);
    return true;
  };

  const add = async () => {
    const name = draft.trim();
    if (!name || saving) return false;
    if (name === "All" || isDuplicateCategory(items, name)) return false;
    const ok = await save(addUniqueCategory(items, name), "Category added");
    if (ok) setDraft("");
    return ok;
  };

  const startEdit = (name) => {
    setEditing(name);
    setEditDraft(name);
  };

  const cancelEdit = () => {
    setEditing(null);
    setEditDraft("");
  };

  const saveEdit = async () => {
    const name = editDraft.trim();
    if (!editing || !name || saving) return false;
    if (name === editing) {
      cancelEdit();
      return true;
    }
    if (name === "All" || isDuplicateCategory(items.filter((item) => item !== editing), name)) {
      return false;
    }
    const ok = await save(
      items.map((item) => (item === editing ? name : item)),
      "Category updated",
    );
    if (ok) cancelEdit();
    return ok ? name : false;
  };

  const confirmDelete = async () => {
    if (!pendingDelete || saving) return false;
    const ok = await save(
      items.filter((item) => item !== pendingDelete),
      "Category deleted",
    );
    if (ok) setPendingDelete(null);
    return ok;
  };

  return {
    items,
    loaded: Boolean(loaded),
    saving,
    draft,
    setDraft,
    duplicate: draft.trim() === "All" || isDuplicateCategory(items, draft),
    add,
    editing,
    editDraft,
    setEditDraft,
    editDuplicate:
      Boolean(editing) &&
      (editDraft.trim() === "All" ||
        isDuplicateCategory(
          items.filter((item) => item !== editing),
          editDraft,
        )),
    startEdit,
    cancelEdit,
    saveEdit,
    pendingDelete,
    requestDelete: setPendingDelete,
    cancelDelete: () => {
      if (!saving) setPendingDelete(null);
    },
    confirmDelete,
  };
};
