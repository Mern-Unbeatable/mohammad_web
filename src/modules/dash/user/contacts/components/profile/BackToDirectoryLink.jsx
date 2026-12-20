import { useLocation, useNavigate } from 'react-router';
import BackLink from '@/components/layout/BackLink';
import { CONTACTS_PATH } from '../../constant/constants';
import { useT } from '@/i18n';

/** History back (-1); falls back to contacts directory on a direct load. */
const BackToDirectoryLink = () => {
  const t = useT();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <BackLink
      className="mb-4"
      onClick={() => {
        if (location.key === 'default') navigate(CONTACTS_PATH);
        else navigate(-1);
      }}
    >
      {t('dash.contacts.back')}
    </BackLink>
  );
};

export default BackToDirectoryLink;
