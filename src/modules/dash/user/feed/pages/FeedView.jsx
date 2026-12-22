import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router";
import DashboardPage from "@/components/layout/DashboardPage";
import ConfirmModal from "@/components/modals/common/ConfirmModal";
import { LeftSidebar, RightSidebar } from "@/components/navigation";
import { usePostEditor } from "../hooks/usePostEditor";
import { toProfilePageUser } from "@/features/dash/user/profile";
import CreatePostModal from "@/components/modals/feed/CreatePostModal";
import FeedComposer from "../components/composer/FeedComposer";
import FeedFilters from "../components/composer/FeedFilters";
import FeedPostList from "../components/FeedPostList";
import ReportPostModal from "@/components/modals/feed/ReportPostModal";
import { DEFAULT_FEED_FILTER, FEED_FILTERS } from "../constants";
import { useCreatePost } from "../hooks/useCreatePost";
import { useFeedPosts } from "../hooks/useFeedPosts";
import { usePostDeletion } from "../hooks/usePostDeletion";
import { useSharedFeedPost } from "../hooks/useSharedFeedPost";
import { AdvertisementDistributionProvider, useAdvertisementDistribution } from "../context/AdvertisementDistributionContext";
import { MembershipRenewalBanner } from "@/components/subscription";
import { useT } from "@/i18n";

const FeedView = () => {
  const { user } = useSelector((state) => state.userProfile);
  const saving = useSelector((state) => state.userFeed.saving);
  const profileUser = useMemo(() => toProfilePageUser(user), [user]);

  const [searchParams] = useSearchParams();
  const sharedPostId = searchParams.get("post");
  const [activeFilter, setActiveFilter] = useState(DEFAULT_FEED_FILTER);
  const [reportPost, setReportPost] = useState(null);

  const feed = useFeedPosts(activeFilter);
  const highlightedPostId = useSharedFeedPost(sharedPostId, feed);
  const create = useCreatePost({ onPublished: feed.refresh });
  const deletion = usePostDeletion();
  const { editingPost, openEditor, closeEditor, saveEdit } = usePostEditor();

  return (
    <AdvertisementDistributionProvider>
      <FeedViewContent
        user={profileUser}
        saving={saving}
        feed={feed}
        highlightedPostId={highlightedPostId}
        create={create}
        deletion={deletion}
        editingPost={editingPost}
        activeFilter={activeFilter}
        reportPost={reportPost}
        openEditor={openEditor}
        closeEditor={closeEditor}
        saveEdit={saveEdit}
        setActiveFilter={setActiveFilter}
        setReportPost={setReportPost}
      />
    </AdvertisementDistributionProvider>
  );
};

/**
 * Inner component that uses the advertisement distribution context.
 * This is separated so it can access useAdvertisementDistribution.
 */
const FeedViewContent = ({
  user,
  saving,
  feed,
  highlightedPostId,
  create,
  deletion,
  editingPost,
  activeFilter,
  reportPost,
  openEditor,
  closeEditor,
  saveEdit,
  setActiveFilter,
  setReportPost,
}) => {
  const t = useT();
  const { feedAds, trackImpression, trackClick } = useAdvertisementDistribution();

  return (
    <div className="">
      <DashboardPage
        spacing="compact"
        className="flex gap-4 !px-2 sm:gap-8 sm:!px-6 lg:!px-8 "
      >
        <LeftSidebar />

        <section className="min-w-0 w-full flex-1 space-y-2 sm:space-y-4">
          <MembershipRenewalBanner />
          <div className="hidden sm:block">
            <FeedComposer user={user} onCreatePost={create.openCreatePost} />
          </div>
          <FeedFilters
            filters={FEED_FILTERS}
            activeFilter={activeFilter}
            onChange={setActiveFilter}
          />
          <FeedPostList
            posts={feed.posts}
            highlightedPostId={highlightedPostId}
            feedAds={feedAds}
            loading={feed.loading}
            failed={feed.failed}
            hasMore={feed.hasMore}
            loadingMore={feed.loadingMore}
            onRetry={feed.reload}
            onLoadMore={feed.loadMore}
            onReport={setReportPost}
            onEdit={openEditor}
            onDelete={deletion.requestDelete}
            onTrackAdImpression={trackImpression}
            onTrackAdClick={trackClick}
          />
        </section>

        <RightSidebar />
      </DashboardPage>

      {create.open ? (
        <CreatePostModal
          open
          onClose={create.closeCreatePost}
          user={user}
          submitting={saving}
          onPublish={create.publish}
          initialOption={create.option}
        />
      ) : null}
      {editingPost ? (
        <CreatePostModal
          open
          mode="edit"
          post={editingPost}
          onClose={closeEditor}
          user={user}
          submitting={saving}
          onPublish={saveEdit}
        />
      ) : null}
      <ReportPostModal
        open={Boolean(reportPost)}
        post={reportPost}
        onClose={() => setReportPost(null)}
      />
      <ConfirmModal
        open={Boolean(deletion.pendingDelete)}
        title={t("dash.feed.deleteTitle")}
        description={t("dash.feed.deleteBody")}
        confirmLabel={t("dash.common.delete")}
        cancelLabel={t("dash.common.cancel")}
        confirming={deletion.deleting}
        onClose={deletion.cancelDelete}
        onConfirm={deletion.confirmDelete}
      />
    </div>
  );
};

export default FeedView;
