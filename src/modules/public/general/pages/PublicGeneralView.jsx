import Container from '@/components/ui/Container';
import GeneralPostCard from '@/components/data-display/GeneralPostCard/GeneralPostCard';
import Pagination from '@/components/common/Pagination/Pagination';
import { CardSkeleton } from '@/components/loader';
import { useLocale, useT } from '@/i18n';
import DocumentMeta from '../components/DocumentMeta';
import GuestAuthPrompt from '../components/GuestAuthPrompt';
import GuestLoadMore from '../components/GuestLoadMore';
import PublicGeneralHero from '../components/PublicGeneralHero';
import {
  POSTS_GRID_CLASS,
  PUBLIC_GENERAL_PATH,
  PUBLIC_POSTS_PAGE_SIZE,
  publicGeneralPostPath,
} from '../constant/constants';
import { usePublicGeneralPosts } from '../hooks/usePublicGeneralPosts';
import { localizePostDates } from '../utils/postDates';

const PublicGeneralView = () => {
  const t = useT();
  const { dateLocale } = useLocale();
  const posts = usePublicGeneralPosts();
  const typeLabels = { news: t('general.types.news'), document: t('general.types.document') };
  const paginationLabels = {
    nav: t('general.pagination.label'),
    first: t('general.pagination.first'),
    previous: t('general.pagination.previous'),
    next: t('general.pagination.next'),
    last: t('general.pagination.last'),
    more: t('general.pagination.more'),
    page: (page) => t('general.pagination.page', { page }),
  };

  return (
    <div className="flex-1">
      <DocumentMeta
        title={t('general.meta.title')}
        description={t('general.meta.description')}
        canonicalPath={PUBLIC_GENERAL_PATH}
      />

      <PublicGeneralHero
        isAuthenticated={posts.isAuthenticated}
        category={posts.category}
        onCategoryChange={posts.onCategoryChange}
      />

      <section className="bg-[#F7F8FA] py-8 lg:py-10">
        <Container>
          {posts.guestLimited ? (
            <div className="mt-8">
              <GuestAuthPrompt
                title={t('general.guest.limitTitle')}
                message={t('general.guest.limitMessage')}
              />
            </div>
          ) : null}

          <div>
            {posts.loading ? (
              <CardSkeleton
                variant="generalPost"
                count={PUBLIC_POSTS_PAGE_SIZE}
                className={POSTS_GRID_CLASS}
              />
            ) : posts.error ? (
              <div className="rounded-xl border border-[#E4E7EC] bg-white px-6 py-10 text-center">
                <p className="text-[15px] font-medium text-deep-blue">
                  {t('general.list.errorTitle')}
                </p>
                <p className="mt-1 text-[14px] text-[#667085]">{posts.error}</p>
                <button
                  type="button"
                  onClick={posts.retry}
                  className="mt-4 inline-flex rounded-full bg-primary px-5 py-2 text-[14px] font-semibold text-white hover:opacity-90"
                >
                  {t('general.list.tryAgain')}
                </button>
              </div>
            ) : !posts.items.length ? (
              <div className="rounded-xl border border-[#E4E7EC] bg-white px-6 py-10 text-center">
                <p className="text-[15px] font-medium text-deep-blue">
                  {t('general.list.emptyTitle')}
                </p>
                <p className="mt-1 text-[14px] text-[#667085]">
                  {t('general.list.emptyHint')}
                </p>
              </div>
            ) : (
              <>
                <div className="relative">
                  <div className={POSTS_GRID_CLASS}>
                    {posts.items.map((post) => (
                      <GeneralPostCard
                        key={post.id}
                        post={localizePostDates(post, dateLocale)}
                        detailHref={publicGeneralPostPath(post.id)}
                        typeLabels={typeLabels}
                      />
                    ))}
                  </div>
                  {!posts.isAuthenticated ? <GuestLoadMore /> : null}
                </div>
                {posts.isAuthenticated && posts.totalPages > 1 ? (
                  <Pagination
                    page={posts.page}
                    totalPages={posts.totalPages}
                    onPageChange={posts.setPage}
                    className="mt-8"
                    labels={paginationLabels}
                  />
                ) : null}
              </>
            )}
          </div>
        </Container>
      </section>
    </div>
  );
};

export default PublicGeneralView;
