import Container from "@/components/ui/Container";
import LanguageSelector from "@/components/i18n/LanguageSelector";
import { useT } from "@/i18n";
import FooterBrand from "./FooterBrand";
import FooterLinkColumn from "./FooterLinkColumn";
import FooterPopularPosts from "./FooterPopularPosts";
import FooterSocialLinks from "./FooterSocialLinks";
import { FOOTER_COMPANY_LINKS, FOOTER_HELP_LINKS } from "./constants";

/** Marketing / public-site footer (RootLayout). */
const PublicFooter = () => {
  const t = useT();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative z-10 mt-auto w-full border-t border-slate-200/70 bg-slate-100">
      <Container className="py-6 sm:py-12 lg:py-14">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-x-4 sm:gap-y-6 lg:grid-cols-4 lg:gap-6 xl:gap-8">
          <div className="min-w-0 sm:col-span-2 lg:col-span-1">
            <FooterBrand />
          </div>
          <FooterLinkColumn title={t("common.footer.platformTitle")} links={FOOTER_COMPANY_LINKS} />
          <FooterLinkColumn title={t("common.footer.helpTitle")} links={FOOTER_HELP_LINKS} />
          <div className="min-w-0 sm:col-span-2 lg:col-span-1">
            <FooterPopularPosts />
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center gap-5 border-t border-slate-200/80 pt-6 sm:mt-10 md:flex-row md:justify-between md:gap-4">
          <p className="order-2 text-center text-[12.5px] text-slate-500 sm:text-[13px] md:order-1 md:text-left">
            {t("common.footer.copyright", { year: currentYear })}
          </p>
          <div className="order-1 md:order-2">
            <FooterSocialLinks />
          </div>
          <LanguageSelector variant="footer" className="order-3 md:justify-end" />
        </div>
      </Container>
    </footer>
  );
};

export default PublicFooter;
