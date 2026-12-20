import { Search } from "lucide-react";
import { useT } from "@/i18n";
import SearchDropdown from "./SearchDropdown";

/** Search input + results dropdown; the mobile and desktop headers style it differently. */
const NavSearchField = ({
  containerRef,
  className,
  iconClassName,
  inputClassName,
  placeholder,
  field,
  dropdown,
}) => {
  const t = useT();
  return (
  <div ref={containerRef} className={className}>
    <Search className={iconClassName} />
    <input
      type="search"
      value={field.query}
      onChange={(e) => field.onChange(e.target.value)}
      onKeyDown={field.onKeyDown}
      onFocus={field.onFocus}
      placeholder={placeholder}
      aria-label={t("dash.nav.searchAria")}
      className={inputClassName}
    />
    <SearchDropdown {...dropdown} />
  </div>
  );
};

export default NavSearchField;
