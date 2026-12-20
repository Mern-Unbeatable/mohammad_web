import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { SearchInput } from "@/components/form-controls";
import Avatar from "@/components/ui/Avatar";
import { useT } from "@/i18n";

const SEARCH_DEBOUNCE_MS = 300;

/**
 * Searchable list of people the current user can message.
 * `selected` is an array of user ids; `multiple` switches radio → checkbox.
 */
const RecipientPicker = ({
  recipients = [],
  loading = false,
  selected = [],
  onChange,
  onSearch,
  multiple = false,
  excludeIds = [],
  emptyText,
  searchPlaceholder,
  emptyMatchText,
  className = "",
  searchClassName = "m-2",
  listClassName = "mt-2 max-h-[400px] space-y-0.5 overflow-y-auto px-2",
}) => {
  const t = useT();
  const [query, setQuery] = useState("");
  const resolvedEmpty = emptyText ?? t("dash.messages.noMembers");
  const resolvedPlaceholder = searchPlaceholder ?? t("dash.messages.searchMembers");

  useEffect(() => {
    const timer = setTimeout(
      () => onSearch?.(query.trim()),
      SEARCH_DEBOUNCE_MS,
    );
    return () => clearTimeout(timer);
  }, [query, onSearch]);

  const visible = recipients.filter((r) => !excludeIds.includes(r.id));

  const toggle = (id) => {
    if (!multiple) {
      onChange?.([id]);
      return;
    }
    onChange?.(
      selected.includes(id)
        ? selected.filter((item) => item !== id)
        : [...selected, id],
    );
  };

  return (
    <div className={className}>
      <SearchInput
        className={searchClassName}
        variant="compact"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={resolvedPlaceholder}
      />

      <ul
        className={listClassName}
        role="listbox"
        aria-multiselectable={multiple}
      >
        {loading && visible.length === 0 ? (
          <li className="flex items-center justify-center py-6 text-[#98A2B3]">
            <Loader2 className="h-5 w-5 animate-spin" />
          </li>
        ) : visible.length === 0 ? (
          <li className="px-2 py-6 text-center text-[13px] text-[#64748B]">
            {query.trim() && emptyMatchText && recipients.length === 0
              ? emptyMatchText.replace("{{term}}", query.trim())
              : recipients.length > 0
                ? query.trim()
                  ? t("dash.messages.everyoneMatch", { term: query.trim() })
                  : t("dash.messages.everyoneMember")
                : query.trim()
                  ? t("dash.messages.noMembersMatch", { term: query.trim() })
                  : resolvedEmpty}
          </li>
        ) : (
          visible.map((recipient) => {
            const isSelected = selected.includes(recipient.id);
            return (
              <li key={recipient.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => toggle(recipient.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors ${
                    isSelected ? "bg-secondary" : "hover:bg-[#F9FAFB]"
                  }`}
                >
                  <Avatar
                    src={recipient.avatar}
                    alt={recipient.name}
                    initials={recipient.initials}
                    size="sm"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-medium text-deep-blue">
                      {recipient.name}
                    </span>
                    {recipient.subtitle ? (
                      <span className="block truncate text-[12px] text-[#64748B]">
                        {recipient.subtitle}
                      </span>
                    ) : null}
                  </span>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      isSelected
                        ? "border-primary bg-primary text-white"
                        : "border-[#D0D5DD]"
                    }`}
                  >
                    {isSelected ? <Check className="h-3 w-3" /> : null}
                  </span>
                </button>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
};

export default RecipientPicker;
