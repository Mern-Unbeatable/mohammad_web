import { lazy, Suspense, useEffect } from "react";
import { Outlet } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { DashboardNavbar, MobileBottomNav } from "@/components/navigation";
import { ExpiredSubscriptionModal } from "@/components/modals";
import { CreatePostActionProvider } from "@/shared/context/CreatePostActionProvider";
import { LayoutChromeProvider } from "@/shared/context/LayoutChromeContext";
import { CallProvider } from "@/features/calls";
import { FloatingChatProvider } from "@/modules/dash/user/floatingChat";
import AuthFooter from "@/components/navigation/footer/AuthFooter";
import { SubscriptionGate } from "@/components/subscription";
import { fetchUserProfile } from "@/features/dash/user/profile";
import { fetchMySubscription } from "@/features/dash/user/subscriptions";
import { useExpiredSubscriptionModal } from "@/shared/hooks/useExpiredSubscriptionModal";
import { withChunkReload } from "@/shared/router/utils/chunkReload";
import { useDocumentLang } from "@/i18n";

const QuickCreatePost = lazy(
  withChunkReload(() => import("@/modules/dash/user/feed/components/composer/QuickCreatePost")),
);

const renderQuickCreatePost = ({ onClose }) => (
  <Suspense fallback={null}>
    <QuickCreatePost onClose={onClose} />
  </Suspense>
);

/**
 * User dashboard shell; owns the `<main>` landmark (pages render `DashboardPage`).
 * `children` replaces the outlet when rendered by the catch-all route.
 */
const UserLayout = ({ children }) => {
  useDocumentLang();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.userProfile.user);
  const subscriptionReady = useSelector(
    (state) => state.userSubscriptions?.subscriptionReady,
  );
  const expiredModal = useExpiredSubscriptionModal();

  useEffect(() => {
    if (!user) dispatch(fetchUserProfile());
  }, [dispatch, user]);

  useEffect(() => {
    if (!subscriptionReady) dispatch(fetchMySubscription());
  }, [dispatch, subscriptionReady]);

  return (
    <CreatePostActionProvider renderFallback={renderQuickCreatePost}>
      <LayoutChromeProvider>
        <CallProvider>
          <FloatingChatProvider>
            <div className="dashboard-shell flex min-h-screen flex-col bg-[#F3F4F6]">
              <DashboardNavbar />
              <main className="flex flex-1 flex-col pb-safe-nav sm:pb-0">
                <SubscriptionGate>{children ?? <Outlet />}</SubscriptionGate>
              </main>
              <div className="hidden xl:block">
                <AuthFooter />
              </div>
              <MobileBottomNav />
              <ExpiredSubscriptionModal
                open={expiredModal.open}
                onClose={expiredModal.onClose}
                onExploreCommunity={expiredModal.onExploreCommunity}
                onRenewSubscription={expiredModal.onRenewSubscription}
              />
            </div>
          </FloatingChatProvider>
        </CallProvider>
      </LayoutChromeProvider>
    </CreatePostActionProvider>
  );
};

export default UserLayout;
