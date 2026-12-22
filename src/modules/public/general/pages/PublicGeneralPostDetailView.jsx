import BackLink from "@/components/layout/BackLink";
import Container from "@/components/ui/Container";
import NotFound from "@/modules/error/NotFound";
import GeneralPostHeader from "@/modules/dash/user/general/components/detail/GeneralPostHeader";
import GeneralPostBody from "@/modules/dash/user/general/components/detail/GeneralPostBody";
import PostActions from "@/modules/dash/user/general/components/detail/PostActions";
import RelatedPosts from "@/modules/dash/user/general/components/detail/RelatedPosts";
import { JobPosterCard } from "@/modules/dash/user/recruitment";
import { useLocation } from "react-router";
import { useLocale, useT } from "@/i18n";
import { localeFromPath } from "@/seo/paths";
import { postDescription } from "@/seo/posts";
import DocumentMeta from "../components/DocumentMeta";
import GuestAuthPrompt from "../components/GuestAuthPrompt";
import GuestConversationPrompt from "../components/GuestConversationPrompt";
import GuestSignInCard from "../components/GuestSignInCard";
import PublicGeneralPostDetailSkeleton from "../components/PublicGeneralPostDetailSkeleton";
import {
  PUBLIC_GENERAL_PATH,
  publicGeneralPostPath,
} from "../constant/constants";
import { usePublicGeneralPostDetail } from "../hooks/usePublicGeneralPostDetail";
import { localizePostDates } from "../utils/postDates";

const PublicGeneralPostDetailView = () => {
  const t = useT();
  const { dateLocale } = useLocale();
  const location = useLocation();
  const detail = usePublicGeneralPostDetail();
  const typeLabels = { news: t("general.types.news"), document: t("general.types.document") };
  const notFound = (
    <NotFound
      eyebrow={t("common.notFound.eyebrow")}
      title={t("common.notFound.title")}
      message={t("common.notFound.message")}
      backLabel={t("common.notFound.backHome")}
    />
  );

  if (detail.notFound) return notFound;

  if (detail.guestBlocked) {
    return (
      <section className="flex-1 bg-[#F7F8FA] py-10 lg:py-14">
        <DocumentMeta
          title={t("general.meta.guestBlockedTitle")}
          description={t("general.meta.guestBlockedDescription")}
          canonicalPath={publicGeneralPostPath(detail.postId)}
          noindex
        />
        <Container className="max-w-3xl">
          <BackLink to={PUBLIC_GENERAL_PATH} className="mb-5">
            {t("general.detail.back")}
          </BackLink>
          <GuestAuthPrompt
            title={t("general.guest.limitTitle")}
            message={t("general.guest.limitMessage")}
          />
        </Container>
      </section>
    );
  }

  if (detail.loading) {
    return (
      <section className="flex-1 bg-[#F7F8FA] py-6 lg:py-8">
        <Container>
          <PublicGeneralPostDetailSkeleton
            showSignInCard={!detail.isAuthenticated}
          />
        </Container>
      </section>
    );
  }

  if (!detail.post) return notFound;

  const post = localizePostDates(detail.post, dateLocale);
  const related = detail.related.map((item) => localizePostDates(item, dateLocale));
  const description = postDescription(detail.post, localeFromPath(location.pathname) || "en");

  return (
    <section className="flex-1 bg-[#F7F8FA] py-6 lg:py-8">
      <DocumentMeta
        title={detail.post.title}
        description={description}
        canonicalPath={publicGeneralPostPath(detail.post.id)}
        image={detail.post.image}
        type="article"
      />

      <Container>
        <BackLink to={PUBLIC_GENERAL_PATH} className="mb-5">
          {t("general.detail.back")}
        </BackLink>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_340px] xl:gap-10">
          <article className="min-w-0 rounded-2xl border border-[#E4E7EC] bg-white p-5 sm:p-7">
            <GeneralPostHeader post={post} typeLabels={typeLabels} />
            <GeneralPostBody
              body={detail.post.body}
              summary={detail.post.summary}
            />
            <PostActions
              post={detail.post}
              onShare={detail.share}
              downloadLabel={t("general.detail.download")}
              shareLabel={t("general.detail.share")}
            />
            {detail.isAuthenticated ? null : <GuestConversationPrompt />}
          </article>

          <aside className="space-y-4 lg:sticky lg:top-[90px] lg:self-start">
            <JobPosterCard
              owner={detail.post.author}
              isSelf={
                Boolean(detail.user?.id) &&
                detail.post.author?.id === detail.user.id
              }
              profileHref={detail.isAuthenticated ? undefined : null}
              title={t("general.detail.postedBy")}
              labels={{
                member: t("general.detail.member"),
                you: t("general.detail.you"),
                viewProfile: t("general.detail.viewProfile"),
                viewProfileOf: (name) => t("general.detail.viewProfileOf", { name }),
              }}
            />
            {detail.isAuthenticated ? null : <GuestSignInCard />}
            <RelatedPosts
              loading={false}
              items={related}
              getPostPath={publicGeneralPostPath}
              title={t("general.detail.relatedPosts")}
              typeLabels={typeLabels}
            />
          </aside>
        </div>
      </Container>
    </section>
  );
};

export default PublicGeneralPostDetailView;
