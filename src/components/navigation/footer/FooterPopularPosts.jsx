import PublicLink from '@/seo/PublicLink';
import { useT } from '@/i18n';
import { publicGeneralPostPath } from '@/modules/public/general';
import { useFooterPopularPosts } from './useFooterPopularPosts';

const FooterPopularPosts = () => {
  const { posts, loading } = useFooterPopularPosts();
  const t = useT();

  return (
    <div className="min-w-0 lg:min-h-[11.5rem]">
      <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-slate-400 sm:text-[12px]">
        {t('common.footer.popularPosts')}
      </p>

      {loading ? (
        <ul className="mt-3 grid grid-cols-1 gap-4 sm:mt-5 sm:grid-cols-2 sm:gap-5 lg:grid-cols-1 lg:gap-5">
          {[0, 1].map((key) => (
            <li key={key} className="flex items-start gap-3" aria-hidden="true">
              <span className="h-12 w-12 shrink-0 animate-pulse rounded-lg bg-slate-200/80 sm:h-14 sm:w-14" />
              <span className="min-w-0 flex-1 space-y-2 pt-1">
                <span className="block h-3.5 w-full animate-pulse rounded bg-slate-200/80" />
                <span className="block h-3.5 w-3/4 animate-pulse rounded bg-slate-200/80" />
                <span className="block h-3 w-20 animate-pulse rounded bg-slate-200/80" />
              </span>
            </li>
          ))}
        </ul>
      ) : posts.length === 0 ? (
        <p className="mt-3 text-[14px] text-slate-400 sm:mt-5">{t('common.footer.noPosts')}</p>
      ) : (
        <ul className="mt-3 grid grid-cols-1 gap-4 sm:mt-5 sm:grid-cols-2 sm:gap-5 lg:grid-cols-1 lg:gap-5">
          {posts.map((post) => (
            <li key={post.id} className="min-w-0">
              <PublicLink
                to={publicGeneralPostPath(post.id)}
                title={post.title}
                className="group flex min-w-0 items-start gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2"
              >
                <span className="relative mt-0.5 h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-200/60 ring-1 ring-slate-200/80 sm:h-14 sm:w-14">
                  <img
                    src={post.image}
                    alt=""
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                </span>
                <span className="min-w-0 flex-1 overflow-hidden">
                  <span className="line-clamp-2 block text-[13.5px] font-semibold leading-snug text-slate-900 transition-colors group-hover:text-primary sm:truncate sm:text-[14px] lg:line-clamp-2 lg:whitespace-normal">
                    {post.title}
                  </span>
                  <span className="mt-1.5 block truncate text-[12px] text-slate-400 sm:text-[12.5px]">
                    {post.date}
                  </span>
                </span>
              </PublicLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default FooterPopularPosts;
