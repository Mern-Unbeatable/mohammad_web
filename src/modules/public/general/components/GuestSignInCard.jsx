import PublicLink from '@/seo/PublicLink';
import { useT } from '@/i18n';
import { JOIN_PATH, LOGIN_PATH } from '../constant/constants';

/** Sidebar sign-in CTA for guests on public General post detail. */
const GuestSignInCard = () => {
  const t = useT();
  return (
  <section className="rounded-xl border border-[#E4E7EC] bg-white p-4">
    <h2 className="text-[18px] font-bold text-deep-blue">{t('general.guest.signInTitle')}</h2>
    <p className="mt-2 text-[13px] leading-relaxed text-[#667085]">
      {t('general.guest.signInMessage')}
    </p>
    <div className="mt-4 flex flex-col gap-2">
      <PublicLink
        to={LOGIN_PATH}
        className="flex w-full items-center justify-center rounded-lg bg-primary px-4 py-2 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
      >
        {t('general.guest.logIn')}
      </PublicLink>
      <PublicLink
        to={JOIN_PATH}
        className="flex w-full items-center justify-center rounded-lg border border-primary/30 bg-[#E8F3FB] px-4 py-2 text-[13px] font-semibold text-primary transition-colors hover:bg-[#D3E8F7]"
      >
        {t('general.guest.signUp')}
      </PublicLink>
    </div>
  </section>
  );
};

export default GuestSignInCard;
