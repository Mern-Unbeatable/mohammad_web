import { Link } from "react-router";
import { Mail } from "lucide-react";
import { useT } from "@/i18n";
import { CONTACT_PATH } from "@/modules/public/contact";
import AuthBrandPanel from "../../components/AuthBrandPanel";
import AuthBottomLinks from "../../components/AuthBottomLinks";
import logo from "@/assets/logo-01.png";
import registerLeftImage from "@/assets/left-02.png";
import RegisterCredentialsStep from "../components/RegisterCredentialsStep";
import RegisterDetailsStep from "../components/RegisterDetailsStep";
import { useRegisterForm } from "../hooks/useRegisterForm";

const RegisterView = () => {
  const t = useT();
  const form = useRegisterForm();

  return (
    <section className="flex min-h-screen w-full lg:h-screen lg:overflow-hidden">
      <AuthBrandPanel image={registerLeftImage} />

      <div className="relative flex flex-1 flex-col overflow-hidden bg-secondary">
        <div
          className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-primary/10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-primary/8"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-1 flex-col items-center overflow-x-hidden overflow-y-auto px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
          <div className="relative z-10 mx-auto my-auto w-full max-w-2xl">
            <div className="mb-2 flex justify-center">
              <img
                src={logo}
                alt="Lab Unity"
                className="h-[72px] w-auto object-contain sm:h-[90px]"
              />
            </div>

            <div className="mb-6 text-center">
              <h1 className="text-[28px] font-bold tracking-[-0.02em] text-deep-blue sm:text-[32px]">
                {t("auth.register.title")}
              </h1>
              <p className="mx-auto mt-1.5 max-w-[540px] text-[14px] leading-[1.6] text-[#64748B] sm:text-[15px]">
                {t("auth.register.subtitle")}
              </p>
            </div>
            
            <div className="border border-pink-100 rounded-2xl bg-white/40">
            <div className="relative overflow-hidden rounded-xl bg-white p-5 m-2 md:m-3 lg:m-4 sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-0 z-10 hidden h-28 w-28 overflow-hidden sm:block"
              >
                <svg
                  className="absolute right-[-36px] top-[30px] origin-center rotate-45 text-primary drop-shadow-sm"
                  width="160"
                  height="28"
                  viewBox="0 0 160 28"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect width="160" height="28" fill="currentColor" />
                  <text
                    x="80"
                    y="14"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#fff"
                    fontSize="11"
                    fontWeight="600"
                    letterSpacing="0.06em"
                    style={{ fontFamily: "inherit" }}
                  >
                    {t("auth.register.ribbon")}
                  </text>
                </svg>
              </div>

              <form className="space-y-6" onSubmit={form.handleSubmit}>
                {form.step === 1 ? (
                  <RegisterCredentialsStep {...form} />
                ) : (
                  <RegisterDetailsStep {...form} />
                )}
              </form>
            </div>
            </div>

            <p className="mt-4 flex flex-wrap items-center justify-center gap-1.5 text-center text-[13px] text-[#64748B] sm:mt-6 sm:text-[14px]">
              <Mail
                className="h-4 w-4 text-[#98A2B3]"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              {t("auth.register.questions")}
              <Link
                to={CONTACT_PATH}
                className="font-medium text-primary hover:underline"
              >
                {t("auth.shared.contactUs")}
              </Link>
            </p>
            <AuthBottomLinks mode="register" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default RegisterView;
