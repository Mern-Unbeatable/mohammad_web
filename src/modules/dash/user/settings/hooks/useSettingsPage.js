import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router";
import { toast } from "react-hot-toast";
import {
  clearProfileError,
  fetchUserProfile,
  toProfilePageUser,
} from "@/features/dash/user/profile";
import { SETTINGS_TABS, TAB_PARAM } from "../constant/constants";
import { resolveTab } from "../utils/account";

/** Signed-in user's account plus the tab selected in the address bar (`?tab=security`). */
export function useSettingsPage() {
  const dispatch = useDispatch();
  const { user, loading, error } = useSelector((state) => state.userProfile);
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    dispatch(clearProfileError());
    dispatch(fetchUserProfile());
  }, [dispatch]);

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  const profileUser = useMemo(() => toProfilePageUser(user), [user]);
  const tab = resolveTab(searchParams.get(TAB_PARAM));

  const setTab = (next) =>
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev);
        params.set(TAB_PARAM, next);
        return params;
      },
      { replace: true },
    );

  return { profileUser, loading, tab, setTab, tabs: SETTINGS_TABS };
}
