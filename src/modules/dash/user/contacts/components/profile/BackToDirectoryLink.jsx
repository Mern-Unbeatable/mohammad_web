import { useLocation, useNavigate } from 'react-router';
import BackLink from '@/components/layout/BackLink';
import { CONTACTS_PATH } from '../../constant/constants';

/** History back (-1); falls back to contacts directory on a direct load. */
const BackToDirectoryLink = () => {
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
      Back
    </BackLink>
  );
};

export default BackToDirectoryLink;
