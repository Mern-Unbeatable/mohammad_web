import { ChevronsRight } from 'lucide-react';
import { useT } from '@/i18n';
import PublicLink from '@/seo/PublicLink';

const linkClass =
  'inline-flex min-h-10 items-center gap-2.5 text-[14px] text-slate-800 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 rounded-sm sm:min-h-0 sm:text-[15px]';

const FooterLinkColumn = ({ title, links }) => {
  const t = useT();

  return (
    <div className="min-w-0">
      <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-slate-400 sm:text-[12px]">
        {title}
      </p>
      <ul className="mt-2 space-y-0.5 md:space-y-1 sm:mt-5 sm:space-y-3.5">
        {links.map(({ to, labelKey, fullLabelKey, key }) => (
          <li key={key ?? `${to}-${labelKey}`}>
            <PublicLink
              to={to}
              className={linkClass}
              title={fullLabelKey ? t(fullLabelKey) : undefined}
            >
              <ChevronsRight className="h-4 w-4 shrink-0 text-primary" strokeWidth={2.25} aria-hidden="true" />
              {t(labelKey)}
            </PublicLink>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default FooterLinkColumn;
