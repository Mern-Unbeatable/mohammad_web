import { useLocale, useT } from '@/i18n';
import DocumentMeta from '@/modules/public/general/components/DocumentMeta';
import LegalDocument from '../components/LegalDocument';
import { getLegalContent } from '../content';
import { PRIVACY_PATH, TERMS_PATH } from '../constant/constants';

const PrivacyPolicyView = () => {
  const t = useT();
  const { locale } = useLocale();

  return (
    <>
      <DocumentMeta
        title={t('legal.privacy.metaTitle')}
        description={t('legal.privacy.metaDescription')}
        canonicalPath={PRIVACY_PATH}
      />
      <LegalDocument
        badge={t('legal.privacy.badge')}
        title={t('legal.privacy.title')}
        intro={t('legal.privacy.intro')}
        related={{ to: TERMS_PATH, label: t('legal.terms.title') }}
        sections={getLegalContent(locale).privacy}
      />
    </>
  );
};

export default PrivacyPolicyView;
