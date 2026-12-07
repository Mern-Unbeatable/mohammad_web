import { useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { clearSettingsError, fetchAdminSettings } from "@/features/dash/admin/settings";

/**
 * Loads the settings and reports `status`: "error" (first load failed), "loading" (nothing in the
 * store yet) or "ready". Settings already in the store show straight away on a later visit while
 * a refresh runs in the background (`refreshing`), so the page never flashes a skeleton.
 */
export const useAdminSettings = () => {
  const dispatch = useDispatch();
  const { settings, loading, loadedRequestId, error, saveError } = useSelector(
    (state) => state.adminSettings,
  );

  const reload = useCallback(() => {
    dispatch(clearSettingsError());
    dispatch(fetchAdminSettings());
  }, [dispatch]);

  useEffect(() => {
    reload();
  }, [reload]);

  useEffect(() => {
    if (saveError) toast.error(saveError);
  }, [saveError]);

  let status = "ready";
  if (!loadedRequestId) status = error && !loading ? "error" : "loading";

  return { status, error, reload, settings, refreshing: loading && Boolean(loadedRequestId) };
};
