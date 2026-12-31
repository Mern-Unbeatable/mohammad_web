import logo from '@/assets/logo.png';
import { useT } from '@/i18n';
import { COMPANY } from '@/modules/public/legal/content/company';
import OptimizedImage from '@/components/ui/OptimizedImage';
import PublicLink from '@/seo/PublicLink';

const FooterBrand = () => {
  const t = useT();

  return (
    <div className="mx-auto max-w-md text-center sm:mx-0 sm:max-w-sm sm:text-left lg:max-w-xs xl:max-w-sm">
      <PublicLink to="/" aria-label={t('common.footer.homeLabel')} className="inline-block shrink-0">
        <OptimizedImage
          src={logo}
          alt="Lab Unity"
          width={459}
          height={439}
          className="mx-auto h-14 w-auto object-contain mix-blend-multiply sm:mx-0 sm:h-16 lg:h-[4.5rem]"
        />
      </PublicLink>
      <p className="mt-2 text-[13.5px] leading-relaxed text-slate-500 sm:mt-3 sm:text-[14px]">
        {t('common.footer.tagline', { company: COMPANY.name })}
      </p>
    </div>
  );
};

export default FooterBrand;
