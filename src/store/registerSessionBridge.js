import { store } from "@/store/store";
import { router } from "@/shared/router/index.jsx";
import { resetAuth, tokenRefreshed } from "@/features/auth";
import { registerSessionBridge } from "@/config";
import { LOGIN_PATH } from "@/shared/constants/authPaths";

/**
 * Wires Redux + router into the axios session bridge (once at app boot).
 */
registerSessionBridge({
  onUnauthorized: () => {
    store.dispatch(resetAuth());
    const path = window.location.pathname;
    if (!path.startsWith(LOGIN_PATH)) {
      router.navigate(LOGIN_PATH, {
        replace: true,
        state: { from: path },
      });
    }
  },
  onTokenRefreshed: (accessToken) => {
    store.dispatch(tokenRefreshed(accessToken));
  },
});
