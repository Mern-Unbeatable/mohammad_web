import logo from '@/assets/logo-02.png';
import AuthBrandPanel from '../../components/AuthBrandPanel';
import ForgotPasswordForm from '../components/ForgotPasswordForm';
import LinkSentState from '../components/LinkSentState';
import { useForgotPassword } from '../hooks/useForgotPassword';

const ForgotPasswordView = () => {
  const { heading, subheading, sentTo, form, sent } = useForgotPassword();

  return (
    <section className="flex min-h-screen flex-1">
      <AuthBrandPanel />

      <div className="flex flex-1 flex-col items-center justify-center bg-secondary px-4 py-10 sm:px-6 sm:py-12">
        <div className="w-full max-w-[500px]">
          <div className="mb-5 flex justify-center">
            <img
              src={logo}
              alt="Lab Unity"
              className="h-[72px] w-auto object-contain sm:h-[84px]"
            />
          </div>

          <div className="mb-8 text-center">
            <h1 className="text-[32px] font-bold tracking-[-0.02em] text-deep-blue sm:text-[36px]">
              {heading}
            </h1>
            <p className="mt-1 text-base text-[#64748B]">{subheading}</p>
          </div>

          <div className="rounded-xl bg-white p-6 sm:p-8">
            {sentTo ? <LinkSentState {...sent} /> : <ForgotPasswordForm {...form} />}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ForgotPasswordView;
