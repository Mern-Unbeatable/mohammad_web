import { useSearchParams } from "react-router";
import { PROFILE_TAB, TAB_PARAM } from "../constant/constants";
import { resolveProfileTab } from "../utils/profileForm";

/** The open profile tab, kept in the address bar so it survives a reload and can be linked to. */
export const useProfileTab = () => {
  const [params, setParams] = useSearchParams();
  const tab = resolveProfileTab(params.get(TAB_PARAM));

  const setTab = (next) =>
    setParams(
      (prev) => {
        const copy = new URLSearchParams(prev);
        if (next === PROFILE_TAB.ACCOUNT) copy.delete(TAB_PARAM);
        else copy.set(TAB_PARAM, next);
        return copy;
      },
      { replace: true },
    );

  return { tab, setTab };
};
