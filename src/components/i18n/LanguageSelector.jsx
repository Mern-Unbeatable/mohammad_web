import { useId } from "react";
import { useLocation, useNavigate } from "react-router";
import { ChevronDown, Globe } from "lucide-react";
import { LOCALE_META, useLocale, useT } from "@/i18n";
import { isPublicPath, stripLocale, withLocale } from "@/seo/paths";

const VARIANTS = {
  footer:
    "border-transparent bg-transparent text-slate-600 hover:text-slate-800 text-[12.5px] sm:text-[13px]",
  pill:
    "border-[#E4E7EC] bg-white text-[#475467] hover:border-[#D0D5DD] text-[13px] lg:text-[14px]",
};

/**
 * Native <select> so keyboard, screen-reader, and mobile pickers work out of
 * the box. Option labels are each language's own name (endonyms).
 */
const LanguageSelector = ({ variant = "pill", className = "" }) => {
  const id = useId();
  const t = useT();
  const { locale, locales, setLocale } = useLocale();
  const location = useLocation();
  const navigate = useNavigate();

  const changeLocale = (next) => {
    setLocale(next);
    if (!isPublicPath(location.pathname)) return;
    const bare = stripLocale(location.pathname);
    navigate(`${withLocale(next, bare)}${location.search}${location.hash}`);
  };

  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <label htmlFor={id} className="sr-only">
        {t("common.language.select")}
      </label>
      <Globe
        className={`pointer-events-none absolute left-3 h-3.5 w-3.5 ${variant === "footer" ? "text-slate-600" : "text-slate-400"}`}
        strokeWidth={2.25}
        aria-hidden="true"
      />
      <select
        id={id}
        value={locale}
        onChange={(event) => changeLocale(event.target.value)}
        className={`cursor-pointer appearance-none rounded-full border py-1.5 pl-8 pr-7 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${VARIANTS[variant] ?? VARIANTS.pill}`}
      >
        {locales.map((code) => (
          <option key={code} value={code} lang={LOCALE_META[code].htmlLang}>
            {LOCALE_META[code].label}
          </option>
        ))}
      </select>
      <ChevronDown
        className={`pointer-events-none absolute right-2.5 h-3.5 w-3.5 ${variant === "footer" ? "text-slate-600" : "text-slate-400"}`}
        strokeWidth={2.25}
        aria-hidden="true"
      />
    </div>
  );
};

export default LanguageSelector;
