import { useLocale, useT } from '@/i18n';
import DocumentMeta from '@/modules/public/general/components/DocumentMeta';
import LegalDocument from '../components/LegalDocument';
import { getLegalContent } from '../content';
import { PRIVACY_PATH, TERMS_PATH } from '../constant/constants';

const TermsOfServiceView = () => {
  const t = useT();
  const { locale } = useLocale();

  return (
    <>
      <DocumentMeta
        title={t('legal.terms.metaTitle')}
        description={t('legal.terms.metaDescription')}
        canonicalPath={TERMS_PATH}
      />
      <LegalDocument
        badge={t('legal.terms.badge')}
        title={t('legal.terms.title')}
        intro={t('legal.terms.intro')}
        related={{ to: PRIVACY_PATH, label: t('legal.privacy.title') }}
        sections={getLegalContent(locale).terms}
      />
    </>
  );
};

export default TermsOfServiceView;
