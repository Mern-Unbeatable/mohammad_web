import SuspendUserModal from "@/components/modals/admin/SuspendUserModal";
import ProfileHero, { ContactInfoCard } from "@/components/data-display/ProfileHero/ProfileHero";
import ActivitySection from "@/components/data-display/ActivitySection/ActivitySection";
import { SubscriptionDetailsCard } from "@/modules/dash/user/profile";
import PanelPage from "@/components/layout/PanelPage";
import PanelBackButton from "@/components/layout/PanelBackButton";
import { StartConversationModal } from "@/modules/messages";
import { PaymentHistoryCard } from "@/components/payments";
import { paymentsApi } from "@/features/payments";
import AccountDetailsCard from "../components/detail/AccountDetailsCard";
import ProfileActivityTabs from "../components/detail/ProfileActivityTabs";
import UserDetailLayout from "../components/detail/UserDetailLayout";
import UserDetailSkeleton from "../components/detail/UserDetailSkeleton";
import { useAdminUserDetail } from "../hooks/useAdminUserDetail";
import { USERS_PATH } from "../constant/constants";

const AdminUserDetailView = () => {
  const {
    status,
    errorMessage,
    selectedUser,
    profileUser,
    posts,
    content,
    account,
    message,
  } = useAdminUserDetail();

  if (status === "loading") {
    return (
      <PanelPage>
        <PanelBackButton fallback={USERS_PATH} className="py-1" />
        <UserDetailSkeleton />
      </PanelPage>
    );
  }

  if (status === "error") {
    return (
      <PanelPage>
        <PanelBackButton fallback={USERS_PATH} className="py-1" />
        <div className="rounded-xl bg-white p-8 text-center shadow-sm">
          <p className="text-[16px] font-semibold text-deep-blue">{errorMessage}</p>
        </div>
      </PanelPage>
    );
  }

  return (
    <PanelPage>
      <PanelBackButton fallback={USERS_PATH} className="py-1" />

      <div className="space-y-4">
        <ProfileHero
          user={profileUser}
          showEdit={false}
          showMessage
          messageHref={message.href}
          onMessage={message.start}
        />

        <UserDetailLayout
          account={
            <AccountDetailsCard
              user={selectedUser}
              updating={account.updating}
              onSuspend={account.openSuspend}
              onActivate={account.activate}
            />
          }
          activity={
            <ProfileActivityTabs
              posts={
                <ActivitySection
                  posts={posts.items}
                  loading={posts.loading}
                  hasMore={posts.hasMore}
                  loadingMore={posts.loadingMore}
                  onLoadMore={posts.loadMore}
                  emptyName={profileUser.firstName || profileUser.name}
                  title={null}
                />
              }
              postsTotal={posts.total}
              content={content.data}
              contentLoading={content.loading}
              kinds={content.kinds}
            />
          }
          aside={
            <>
              <SubscriptionDetailsCard
                subscription={profileUser.subscription}
                manageable={false}
                accent
              />
              <ContactInfoCard user={profileUser} showProfessional narrow accent />
              <PaymentHistoryCard
                title="Payment history"
                subtitle="Stripe payments and invoices for this account."
                emptyMessage="No payments recorded for this account."
                fetcher={paymentsApi.getAdminPayments}
                params={{ userId: selectedUser.id }}
                pageSize={5}
                compact
              />
            </>
          }
        />
      </div>

      <SuspendUserModal
        open={account.suspendOpen}
        userName={profileUser.name}
        onClose={account.closeSuspend}
        onConfirm={account.suspend}
      />

      <StartConversationModal
        open={message.open}
        title="New message"
        description={`Start a conversation with ${profileUser.name}.`}
        recipient={profileUser}
        onClose={message.close}
        onSend={message.send}
      />
    </PanelPage>
  );
};

export default AdminUserDetailView;
