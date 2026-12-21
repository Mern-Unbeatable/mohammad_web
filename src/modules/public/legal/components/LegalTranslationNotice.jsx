import { Info } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';
import { useLocale, useT } from '@/i18n';
import { localeFromPath, stripLocale, withLocale } from '@/seo/paths';
import { LEGAL_TRANSLATION_STATUS } from '../constant/constants';

/** Shown above non-English legal texts: convenience translation, English prevails. */
const LegalTranslationNotice = () => {
  const t = useT();
  const { locale, setLocale } = useLocale();
  const location = useLocation();
  const navigate = useNavigate();

  const readEnglish = () => {
    setLocale('en');
    if (localeFromPath(location.pathname)) {
      navigate(withLocale('en', stripLocale(location.pathname)));
    }
  };

  if (!LEGAL_TRANSLATION_STATUS[locale]) return null;

  return (
    <div
      role="note"
      aria-labelledby="legal-translation-notice-title"
      data-translation-status={LEGAL_TRANSLATION_STATUS[locale]}
      className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-[14px] leading-relaxed text-amber-900 sm:p-5"
    >
      <Info aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
      <div className="min-w-0">
        <p id="legal-translation-notice-title" className="font-semibold">
          {t('legal.notice.title')}
        </p>
        <p className="mt-1">
          {t('legal.notice.body')}{' '}
          <button
            type="button"
            onClick={readEnglish}
            className="font-semibold text-primary underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {t('legal.notice.switchToEnglish')}
          </button>
        </p>
      </div>
    </div>
  );
};

export default LegalTranslationNotice;
