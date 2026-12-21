import PublicLink from '@/seo/PublicLink';
import { useT } from '@/i18n';
import { JOIN_PATH, LOGIN_PATH } from '../constant/constants';

/** Replaces comment / interaction inputs for guests on public General posts. */
const GuestConversationPrompt = () => {
  const t = useT();
  return (
  <div className="mt-8 rounded-xl border border-dashed border-[#D0D5DD] bg-[#F9FAFB] px-5 py-6 text-center">
    <p className="text-[15px] font-semibold text-deep-blue">
      {t('general.guest.conversationTitle')}
    </p>
    <p className="mt-1 text-[13px] text-[#667085]">
      {t('general.guest.conversationMessage')}
    </p>
    <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
      <PublicLink
        to={LOGIN_PATH}
        className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-2 text-[13px] font-semibold text-white hover:opacity-90"
      >
        {t('general.guest.logIn')}
      </PublicLink>
      <PublicLink
        to={JOIN_PATH}
        className="inline-flex items-center justify-center rounded-full border border-[#E4E7EC] bg-white px-5 py-2 text-[13px] font-semibold text-deep-blue hover:bg-white"
      >
        {t('general.guest.signUp')}
      </PublicLink>
    </div>
  </div>
  );
};

export default GuestConversationPrompt;
