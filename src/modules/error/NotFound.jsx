import PublicLink from '@/seo/PublicLink';
import { useT } from '@/i18n';

const NotFound = ({ eyebrow, title, message, backLabel }) => {
  const t = useT();
  eyebrow ??= t('common.notFound.eyebrow');
  title ??= t('common.notFound.title');
  message ??= t('common.notFound.message');
  backLabel ??= t('common.notFound.backHome');
  return (
    <section className="flex min-h-[60vh] flex-1 items-center justify-center bg-[#F7F8FA] px-6 py-16">
      <div className="text-center">
        <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-primary">
          {eyebrow}
        </p>
        <h1 className="mt-3 text-[72px] font-bold leading-none tracking-[-0.04em] text-deep-blue sm:text-[96px]">
          404
        </h1>
        <h2 className="mt-4 text-[24px] font-bold text-deep-blue sm:text-[28px]">
          {title}
        </h2>
        <p className="mx-auto mt-3 max-w-[420px] text-base leading-[1.65] text-[#64748B]">
          {message}
        </p>
        <PublicLink
          to="/"
          className="mt-8 inline-flex rounded-md bg-primary px-6 py-3 text-[15px] font-semibold text-white transition-opacity hover:opacity-90"
        >
          {backLabel}
        </PublicLink>
      </div>
    </section>
  );
};

export default NotFound;
