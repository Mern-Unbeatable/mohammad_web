import { translate } from "./translate";
import { resolveInitialLocale } from "./storage";

/** Translate with the stored UI locale. Hooks and event handlers use this outside render. */
export const uiText = (key, vars) => translate(resolveInitialLocale(), key, vars);
