import { Link } from 'react-router';
import { ArrowRight, BookOpen, Clock, TrendingUp, User } from 'lucide-react';
import { useT } from '@/i18n';

const PopularPosts = ({ posts, basePath }) => {
  const t = useT();
  return (
  <aside className="min-w-0 lg:sticky lg:top-[78px] lg:self-start">
    <div className="mb-3 flex items-center gap-2">
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#E8F3FB] text-primary">
        <TrendingUp className="h-3.5 w-3.5" aria-hidden />
      </span>
      <h2 className="text-[13px] font-bold text-deep-blue">{t('dash.blogs.popular')}</h2>
    </div>

    <ul className="overflow-hidden rounded-xl border border-[#E4E7EC] bg-white shadow-sm">
      {posts.length ? (
        posts.map((post, index) => {
          const readMinutes = String(post.raw?.readTime ?? post.readTime ?? '').match(/\d+/);
          const readTime = readMinutes
            ? t('dash.blogs.readTime', { count: Number(readMinutes[0]) })
            : post.readTime;
          return (
          <li key={post.id} className="border-b border-[#E4E7EC] last:border-b-0">
            <Link
              to={`${basePath}/${post.slug}`}
              className="group flex gap-3 p-3.5 transition-colors hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/30"
            >
              <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#F2F4F7]">
                <img
                  src={post.image}
                  alt=""
                  className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                />
                <span className="absolute left-1 top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-deep-blue/85 px-1 text-[10px] font-bold text-white">
                  {index + 1}
                </span>
              </span>

              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-[13px] font-semibold leading-snug text-deep-blue transition-colors group-hover:text-primary">
                  {post.title}
                </span>
                <span className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-[#667085]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3 shrink-0 text-[#98A2B3]" aria-hidden />
                    {readTime}
                  </span>
                  <span className="inline-flex min-w-0 items-center gap-1">
                    <User className="h-3 w-3 shrink-0 text-[#98A2B3]" aria-hidden />
                    <span className="truncate">{post.author}</span>
                  </span>
                </span>
                <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-primary opacity-0 transition-opacity group-hover:opacity-100">
                  {t('dash.blogs.readArticle')}
                  <ArrowRight className="h-3 w-3" aria-hidden />
                </span>
              </span>
            </Link>
          </li>
          );
        })
      ) : (
        <li className="flex flex-col items-center gap-2 px-4 py-8 text-center">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F2F4F7] text-[#98A2B3]">
            <BookOpen className="h-5 w-5" aria-hidden />
          </span>
          <p className="text-[13px] font-medium text-deep-blue">{t('dash.blogs.noOther')}</p>
          <p className="text-[12px] text-[#667085]">{t('dash.blogs.checkBack')}</p>
        </li>
      )}
    </ul>
  </aside>
  );
};

export default PopularPosts;
