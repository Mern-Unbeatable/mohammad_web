import GeneralPostCard from '@/components/data-display/GeneralPostCard/GeneralPostCard';
import CreateGeneralPostModal from '@/components/modals/general/CreateGeneralPostModal';
import DashboardPage from '@/components/layout/DashboardPage';
import { useSubscriptionAccess } from '@/shared/hooks/useSubscriptionAccess';
import GeneralToolbar from '../components/toolbar/GeneralToolbar';
import PostsGrid from '../components/posts/PostsGrid';
import { useGeneralPosts } from '../hooks/useGeneralPosts';
import { GENERAL_VIEW, generalPostPath } from '../constant/constants';

const GeneralView = () => {
  const general = useGeneralPosts();
  const { isLocked } = useSubscriptionAccess();

  return (
    <div className="bg-gradient-to-br from-secondary via-white to-pink-secondary/60">

    <DashboardPage>
      <GeneralToolbar
        category={general.category}
        onCategoryChange={general.changeCategory}
        activeView={GENERAL_VIEW.BROWSE}
        onCreatePost={general.openModal}
        showMyPost={!isLocked}
        showCreatePost={!isLocked}
        />

      <PostsGrid
        loading={general.loading}
        items={general.items}
        renderCard={(post) => (
          <GeneralPostCard
            key={post.id}
            post={post}
            variant="browse"
            detailHref={generalPostPath(post.id)}
            />
          )}
          page={general.page}
        totalPages={general.totalPages}
        onPageChange={general.setPage}
        />

      {!isLocked ? (
        <CreateGeneralPostModal
        open={general.modalOpen}
        onClose={general.closeModal}
        onSubmit={general.createPost}
        saving={general.saving}
        />
      ) : null}
    </DashboardPage>
      </div>
  );
};

export default GeneralView;
