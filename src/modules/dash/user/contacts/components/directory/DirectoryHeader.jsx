import { useT } from '@/i18n';

const DirectoryHeader = () => {
  const t = useT();
  return (
  <div className="mb-6">
    <h1 className="text-[28px] font-bold text-deep-blue sm:text-[32px]">{t('dash.contacts.title')}</h1>
    <p className="mt-1 text-[14px] text-[#64748B] sm:text-[15px]">
      {t('dash.contacts.subtitle')}
    </p>
  </div>
  );
};

export default DirectoryHeader;
