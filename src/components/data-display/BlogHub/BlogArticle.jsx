import { Calendar, Clock, User } from 'lucide-react';
import BackLink from '@/components/layout/BackLink';

const metaItem = 'inline-flex items-center gap-1.5';

const BlogArticle = ({ detail, basePath }) => (
  <article className="min-w-0">
    <BackLink to={basePath} className="mb-4 sm:mb-5">
      Back to Blogs
    </BackLink>

    <img
      src={detail.image}
      alt=""
      className="aspect-[16/9] w-full rounded-lg object-cover sm:rounded-xl"
    />

    <h1 className="mt-5 text-[22px] font-bold leading-tight text-deep-blue sm:mt-6 sm:text-[28px] lg:text-[32px]">
      {detail.title}
    </h1>

    <p className="mt-3 flex flex-col gap-1.5 text-[12px] text-[#64748B] sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-2 sm:text-[13px]">
      <span className={metaItem}>
        <User className="h-3.5 w-3.5 shrink-0" aria-hidden />
        By {detail.authorDisplay}
      </span>
      <span className="hidden sm:inline" aria-hidden>
        |
      </span>
      <span className={metaItem}>
        <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden />
        Published on {detail.publishedOn}
      </span>
      <span className="hidden sm:inline" aria-hidden>
        |
      </span>
      <span className={metaItem}>
        <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden />
        {detail.readTime}
      </span>
    </p>

    <div className="mt-6 space-y-4 sm:mt-8">
      {detail.body.map((paragraph) => (
        <p key={paragraph} className="text-[14px] leading-[1.75] text-[#475467] sm:text-[15px]">
          {paragraph}
        </p>
      ))}
    </div>
  </article>
);

export default BlogArticle;
