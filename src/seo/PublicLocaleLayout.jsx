import { useLayoutEffect } from "react";
import { Outlet, useParams } from "react-router";
import { isSupportedLocale, useLocale } from "@/i18n";
import NotFound from "@/modules/error/NotFound";

/** Language URL shell: `/fr/pricing` sets French before the public page renders. */
const PublicLocaleLayout = () => {
  const { locale: localeParam } = useParams();
  const { locale, setLocale } = useLocale();

  useLayoutEffect(() => {
    if (isSupportedLocale(localeParam) && localeParam !== locale) setLocale(localeParam);
  }, [localeParam, locale, setLocale]);

  if (!isSupportedLocale(localeParam)) return <NotFound />;
  return <Outlet />;
};

export default PublicLocaleLayout;
