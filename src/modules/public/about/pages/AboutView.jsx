import { useT } from "@/i18n";
import DocumentMeta from "@/modules/public/general/components/DocumentMeta";
import { ABOUT_PATH } from "../constant/constants";
import AboutHero from "../components/AboutHero";
import AboutMission from "../components/AboutMission";
import AboutPillars from "../components/AboutPillars";
import AboutCta from "../components/AboutCta";

const AboutView = () => {
  const t = useT();

  return (
    <div className="flex-1">
      <DocumentMeta
        title={t("about.meta.title")}
        description={t("about.meta.description")}
        canonicalPath={ABOUT_PATH}
      />
      <AboutHero />
      <AboutMission />
      <AboutPillars />
      <AboutCta />
    </div>
  );
};

export default AboutView;
