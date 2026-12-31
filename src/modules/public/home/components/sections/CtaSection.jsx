import PublicLink from "@/seo/PublicLink";
import {
  ArrowRight,
  Briefcase,
  CalendarDays,
  Check,
  ShoppingBag,
  Users,
} from "lucide-react";
import Container from "@/components/ui/Container";
import OptimizedImage from "@/components/ui/OptimizedImage";
import { useT } from "@/i18n";
import { FadeUp } from "@/shared/motion/LandingMotion.jsx";
import { useHomeCta } from "../../hooks/useHomeCta";
import { PRICING_PATH } from "@/modules/public/pricing";
import { CONNECT_AVATARS } from "../../constant/constants";

const BENEFITS = [
  { icon: Users, labelKey: "home.cta.benefits.network" },
  { icon: ShoppingBag, labelKey: "home.cta.benefits.marketplace" },
  { icon: Briefcase, labelKey: "home.cta.benefits.jobs" },
  { icon: CalendarDays, labelKey: "home.cta.benefits.events" },
];

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-[15px] font-medium leading-none transition-colors xl:px-8 xl:py-3.5 xl:text-[16px]";

const CtaSection = () => {
  const t = useT();
  const cta = useHomeCta();

  return (
    <section className="bg-gradient-to-br from-secondary via-white to-pink-secondary/60 py-10 lg:py-20 xl:py-24 ">
      <Container>
        <div className="relative overflow-hidden rounded-3xl border border-[#E4ECF5] bg-gradient-to-br from-secondary via-white to-pink-secondary/60 px-4 py-6 shadow-sm sm:px-10 lg:px-12 lg:py-14 xl:px-16 xl:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-primary/10 blur-[100px]"
          />

          {!cta.isMember && (
            <p className="absolute right-[-60px] top-[46px] z-10 w-[240px] rotate-45 bg-primary py-1.5 text-center text-[11px] font-bold uppercase tracking-[0.12em] text-white shadow-md shadow-primary/30">
              {t("home.cta.ribbon")}
            </p>
          )}

          <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12 xl:gap-16">
            <FadeUp className="text-center lg:text-left">
              <p className="inline-flex items-center gap-2 rounded-full bg-primary/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary xl:text-[12px]">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                {cta.isMember ? t("home.cta.eyebrowMember") : t("home.cta.eyebrowGuest")}
              </p>

              <h2 className="mt-4 text-[28px] font-bold leading-[1.15] tracking-[-0.02em] text-deep-blue sm:text-[32px] lg:mt-5 lg:text-[34px] xl:text-[42px] xl:leading-[1.12]">
                {cta.isMember ? t("home.cta.titleMemberLead") : t("home.cta.titleGuestLead")}{" "}
                <span className="text-primary">
                  {cta.isMember ? t("home.cta.titleMemberAccent") : t("home.cta.titleGuestAccent")}
                </span>
              </h2>

              <p className="mx-auto mt-4 max-w-[520px] text-[15px] leading-[1.7] text-[#64748B] lg:mx-0 lg:mt-5 xl:text-[16px]">
                {cta.isMember ? t("home.cta.bodyMember") : t("home.cta.bodyGuest")}
              </p>

              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row lg:mt-8 lg:justify-start">
                <PublicLink
                  to={cta.to}
                  className={`${buttonBase} group w-full bg-primary text-white shadow-lg shadow-primary/20 hover:bg-[#0767AD] sm:w-auto`}
                >
                  {t(`home.cta.buttons.${cta.kind}`)}
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                    strokeWidth={2.5}
                  />
                </PublicLink>
                {!cta.isMember && (
                  <PublicLink
                    to={PRICING_PATH}
                    className={`${buttonBase} w-full border border-[#E4E7EC] bg-white text-deep-blue hover:bg-[#F8FAFC] sm:w-auto`}
                  >
                    {t("home.cta.pricing")}
                  </PublicLink>
                )}
              </div>

              {!cta.isMember && (
                <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 lg:justify-start">
                  {t("home.cta.trustPoints").map((point) => (
                    <li
                      key={point}
                      className="flex items-center gap-2 text-[13px] text-[#475467] xl:text-[14px]"
                    >
                      <Check
                        className="h-4 w-4 shrink-0 text-green-primary"
                        strokeWidth={2.5}
                      />
                      {point}
                    </li>
                  ))}
                </ul>
              )}
            </FadeUp>

            <FadeUp
              delay={0.12}
              className="mx-auto w-full max-w-[380px] lg:relative lg:top-6 lg:mx-0 lg:justify-self-end xl:top-4 xl:max-w-[440px]"
            >
              <div className="rounded-2xl bg-gradient-to-br from-deep-blue to-[#13265C] p-6 shadow-xl shadow-deep-blue/20 ring-1 ring-white/5 xl:p-7">
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-2">
                    {CONNECT_AVATARS.map(({ src, width, height }) => (
                      <OptimizedImage
                        key={src}
                        src={src}
                        alt=""
                        width={width}
                        height={height}
                        className="h-8 w-8 rounded-full object-cover ring-2 ring-deep-blue xl:h-9 xl:w-9"
                      />
                    ))}
                  </div>
                  <div className="leading-tight">
                    <p className="text-[14px] font-semibold text-white xl:text-[15px]">
                      {t("home.cta.joinedCount")}
                    </p>
                    <p className="mt-0.5 text-[12px] text-white/60 xl:text-[13px]">
                      {t("home.cta.joinedPeriod")}
                    </p>
                  </div>
                </div>

                <div className="my-5 border-t border-white/10" />

                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/50">
                  {t("home.cta.everything")}
                </p>
                <ul className="mt-3 space-y-3">
                  {BENEFITS.map(({ icon, labelKey }) => {
                    const BenefitIcon = icon;
                    return (
                      <li key={labelKey} className="flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                          <BenefitIcon
                            className="h-4 w-4 text-[#4FA9EC]"
                            strokeWidth={2.25}
                          />
                        </span>
                        <span className="text-[13px] font-medium text-white/90 xl:text-[14px]">
                          {t(labelKey)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </FadeUp>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default CtaSection;
