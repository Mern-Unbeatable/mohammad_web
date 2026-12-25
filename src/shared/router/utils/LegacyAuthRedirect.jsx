import { Navigate, useLocation, useParams } from 'react-router';

/** Sends old auth URLs to the `/auth/*` routes and keeps query, hash, token, and state. */
const LegacyAuthRedirect = ({ to }) => {
  const { search, hash, state } = useLocation();
  const { token } = useParams();
  const pathname = token ? `${to}/${token}` : to;
  return <Navigate to={`${pathname}${search}${hash}`} replace state={state} />;
};

export default LegacyAuthRedirect;
