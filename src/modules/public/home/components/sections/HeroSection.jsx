import { useLocation } from "react-router";
import PublicLink from "@/seo/PublicLink";
import { localizeTo } from "@/seo/paths";
import { ArrowRight, Check, Compass } from "lucide-react";
import heroImage from "@/assets/hero.png";
import Container from "@/components/ui/Container";
import OptimizedImage from "@/components/ui/OptimizedImage";
import { useT } from "@/i18n";
import { FadeUp, Pulse } from "@/shared/motion/LandingMotion.jsx";
import { useHomeCta } from "../../hooks/useHomeCta";
import { scrollToSection } from "../../utils/scrollToSection";
import {
  EXPLORE_SECTION_ID,
  HOME_SECTIONS,
} from "../../constant/constants";

const HeroSection = () => {
  const t = useT();
  const cta = useHomeCta();
  const { pathname } = useLocation();

  return (
    <section
      id={HOME_SECTIONS.PLATFORM}
      className="relative scroll-mt-[72px] overflow-hidden bg-gradient-to-br from-secondary via-white to-pink-secondary/60 lg:scroll-mt-[76px] xl:scroll-mt-[84px]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-primary/10 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-0 h-full w-[55%] bg-[radial-gradient(ellipse_at_left,rgba(8,118,196,0.08)_0%,rgba(240,246,252,0.6)_45%,transparent_75%)] lg:w-[48%] xl:w-[55%]"
      />

      <Container className="relative grid grid-cols-1 items-center gap-6 py-10 sm:gap-10 lg:grid-cols-2 lg:items-start lg:gap-8 lg:py-16 xl:grid-cols-[1fr_1.08fr] xl:items-center xl:gap-12 xl:py-28">
        <div className="mx-auto flex w-full min-w-0 max-w-[540px] flex-col items-center text-center lg:mx-0 lg:max-w-[420px] lg:items-start lg:text-left xl:max-w-none">
          <FadeUp
            inView={false}
            className="mb-2 inline-flex items-center gap-2 rounded-full border border-white bg-[#fdfdfd] px-3.5 py-1.5 xl:mb-4 xl:gap-2.5 xl:px-4 xl:py-2"
          >
            <Pulse
              className="h-2 w-2 shrink-0 rounded-full bg-pink-light xl:h-2.5 xl:w-2.5"
              duration={2.2}
              scale={0.85}
            />
            <span className="text-[13px] font-semibold leading-none text-pink-light/80 xl:text-[14px]">
              {t("home.hero.badge")}
            </span>
          </FadeUp>
          <FadeUp inView={false} delay={0.1} className="w-full min-w-0">
            <h1 className="hyphens-auto break-words text-[36px] font-bold leading-[1.15] tracking-[-0.02em] text-deep-blue sm:text-[42px] lg:text-[38px] lg:leading-[1.2] xl:text-[64px] xl:leading-[1.15]">
              {t("home.hero.titleLead")}{" "}
              <span className="text-pink-light">{t("home.hero.titleConnect")}</span>{" "}
              {t("home.hero.titleMiddle")}{" "}
              <span className="text-primary">{t("home.hero.titleAccent")}</span>
            </h1>
          </FadeUp>

          <FadeUp inView={false} delay={0.2} className="w-full min-w-0">
            <p className="mx-auto mt-2 max-w-[500px] text-[16px] leading-[1.65] text-[#6B7280] lg:mx-0 lg:mt-4 lg:max-w-none lg:text-[15px] lg:leading-[1.6] xl:mt-6 xl:max-w-[640px] xl:text-[18px] xl:leading-[1.7]">
              {t("home.hero.body")}
            </p>
          </FadeUp>

          <FadeUp inView={false} delay={0.44} className="w-full min-w-0">
            <div className="mt-4 flex w-full justify-center lg:justify-start">
              <ul className="flex w-full max-w-full shrink-0 flex-col overflow-hidden rounded-2xl border border-green-100 bg-white/70 backdrop-blur-sm xl:w-max xl:max-w-none xl:flex-row xl:rounded-full">
                {t("home.hero.features").map((feature, index) => (
                  <li
                    key={feature}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2.5 text-[13px] font-medium tracking-tight text-black xl:justify-start xl:whitespace-nowrap xl:px-2 ${
                      index > 0 ? "border-t border-green-100 xl:border-l xl:border-t-0" : ""
                    }`}
                  >
                    <Check className="h-4 w-4 text-[#7ec4f0]" strokeWidth={2.1} aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          </FadeUp>

          <FadeUp inView={false} delay={0.32} className="w-full min-w-0">
            <div className="mt-4 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-center lg:mt-6 lg:justify-start lg:gap-2.5 xl:mt-8 xl:gap-4">
              <PublicLink
                to={cta.to}
                className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-7 py-3 text-[15px] font-medium leading-none text-white transition-opacity hover:opacity-90 sm:w-auto lg:px-6 lg:py-2.5 lg:text-[14px] xl:px-9 xl:py-3.5 xl:text-[16px]"
              >
                {t(`home.hero.cta.${cta.kind}`)}
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                  strokeWidth={2.5}
                  aria-hidden="true"
                />
              </PublicLink>
              <PublicLink
                to={localizeTo(pathname, `/#${EXPLORE_SECTION_ID}`)}
                onClick={scrollToSection(EXPLORE_SECTION_ID)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-secondary px-7 border border-white py-3 text-[15px] font-medium leading-none text-deep-blue transition-colors hover:bg-[#E3EEF8] sm:w-auto lg:px-6 lg:py-2.5 lg:text-[14px] xl:px-9 xl:py-3.5 xl:text-[16px]"
              >
                <Compass className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
                {t("home.hero.explore")}
              </PublicLink>
            </div>
          </FadeUp>
        </div>

        <div className="min-w-0 p-3 rounded-2xl bg-amber-500/5 border-2 border-white">
          <OptimizedImage
            src={heroImage}
            alt={t("home.hero.imageAlt")}
            width={539}
            height={468}
            priority
            className="w-full rounded-xl border border-white/40 object-cover  lg:aspect-[5/4] lg:max-h-[360px] xl:max-h-none xl:min-h-[520px] xl:rounded-xl xl:aspect-[5/4]"
          />
        </div>
      </Container>
    </section>
  );
};

export default HeroSection;
