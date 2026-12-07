import { useSearchParams } from "react-router";
import { SETTINGS_TAB, SETTINGS_TABS, TAB_PARAM } from "../constant/constants";

/** Tab named by `?tab=`, falling back to the first one for missing or unknown values. */
export const resolveSettingsTab = (value) =>
  SETTINGS_TABS.some((tab) => tab.id === value) ? value : SETTINGS_TAB.MEMBERSHIP;

/** The open settings tab, kept in the address bar so it survives a reload and can be linked to. */
export const useSettingsTab = () => {
  const [params, setParams] = useSearchParams();
  const tab = resolveSettingsTab(params.get(TAB_PARAM));

  const setTab = (next) =>
    setParams(
      (prev) => {
        const copy = new URLSearchParams(prev);
        if (next === SETTINGS_TAB.MEMBERSHIP) copy.delete(TAB_PARAM);
        else copy.set(TAB_PARAM, next);
        return copy;
      },
      { replace: true },
    );

  return { tab, setTab };
};
