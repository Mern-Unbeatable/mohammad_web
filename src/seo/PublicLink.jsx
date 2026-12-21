import { Link, useLocation } from "react-router";
import { localizeTo } from "./paths";

/** Public link that stays on the current language URL when one is present. */
const PublicLink = ({ to, ...props }) => {
  const { pathname } = useLocation();
  return <Link to={typeof to === "string" ? localizeTo(pathname, to) : to} {...props} />;
};

export default PublicLink;
