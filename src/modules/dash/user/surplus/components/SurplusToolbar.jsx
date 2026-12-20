import { Link } from 'react-router';
import { FlaskConical, Globe, List, Plus } from 'lucide-react';
import ScrollRow from '@/components/common/scrolls/ScrollRow';
import { SearchInput } from '@/components/form-controls';
import { useT } from '@/i18n';
import { SEARCH_MAX_LENGTH } from '@/shared/utils/urlFilters';
import {
  CREATE_SURPLUS_PATH,
  MY_SURPLUS_PATH,
  SURPLUS_PATH,
  SURPLUS_VIEW,
} from '../constant/constants';

const actionBtn =
  'inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-[12px] font-semibold transition-colors';

const chip =
  'shrink-0 snap-start whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30';

const scrollChipIntoView = (event) => {
  event.currentTarget.scrollIntoView({
    behavior: 'smooth',
    block: 'nearest',
    inline: 'center',
  });
};

const FILTERS = [
  { id: 'all', label: 'All', kind: 'All', pricing: 'All' },
  { id: 'offering', label: 'Offering', kind: 'Offering', pricing: 'All' },
  { id: 'looking', label: 'Looking For', kind: 'Looking For', pricing: 'All' },
  { id: 'free', label: 'Free', kind: 'All', pricing: 'Free' },
  { id: 'paid', label: 'Paid', kind: 'All', pricing: 'Paid' },
];

const SurplusToolbar = ({
  query = '',
  onQueryChange,
  kind = 'All',
  onKindChange,
  pricingType = 'All',
  onPricingChange,
  expiringSoon = false,
  onToggleExpiringSoon,
  activeView = SURPLUS_VIEW.BROWSE,
  showFilters = true,
}) => {
  const t = useT();
  const selectFilter = (filter) => {
    onKindChange?.(filter.kind);
    onPricingChange?.(filter.pricing);
  };

  const isFilterActive = (filter) =>
    kind === filter.kind && pricingType === filter.pricing && !expiringSoon;

  return (
    <div className="space-y-4">
  {/* Header row: stacks on mobile, side-by-side on large screens */}
  <div className="flex flex-col gap-3 sm:gap-4 lg:flex-row lg:items-start lg:justify-between">
    {/* Title + subtitle */}
    <div className="min-w-0">
      <h1 className="flex items-center gap-1.5 text-base font-bold text-deep-blue sm:gap-2 sm:text-2xl lg:text-[32px]">
        <FlaskConical
          className="h-4 w-4 shrink-0 text-primary sm:h-5 sm:w-5 lg:h-7 lg:w-7"
          aria-hidden="true"
        />
        <span className="truncate sm:whitespace-normal">
          {t('dash.surplus.title')}
        </span>
      </h1>
      <p className="mt-1 text-[11px] leading-snug text-[#64748B] sm:text-xs md:text-sm">
        {t('dash.surplus.subtitle')}
      </p>
    </div>

    {/* Action buttons: full-width grid on mobile, inline on larger screens */}
    <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3 sm:flex sm:flex-wrap sm:gap-2">
      <Link
        to={SURPLUS_PATH}
        aria-current={activeView === SURPLUS_VIEW.BROWSE ? 'page' : undefined}
        className={`${actionBtn} justify-center text-xs sm:text-sm ${
          activeView === SURPLUS_VIEW.BROWSE
            ? 'bg-secondary text-primary'
            : 'border border-primary/30 text-primary hover:bg-secondary'
        }`}
      >
        <Globe className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">{t('dash.surplus.public')}</span>
      </Link>
      <Link
        to={MY_SURPLUS_PATH}
        aria-current={activeView === SURPLUS_VIEW.MINE ? 'page' : undefined}
        className={`${actionBtn} justify-center text-xs sm:text-sm ${
          activeView === SURPLUS_VIEW.MINE
            ? 'bg-green-secondary text-green-primary'
            : 'border border-green-primary/30 text-green-primary hover:bg-green-secondary'
        }`}
      >
        <List className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">{t('dash.surplus.mine')}</span>
      </Link>
      <Link
        to={CREATE_SURPLUS_PATH}
        className={`${actionBtn} justify-center bg-primary text-xs text-white hover:bg-[#066BB0] sm:text-sm`}
      >
        <Plus className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">{t('dash.surplus.post')}</span>
      </Link>
    </div>
  </div>

  {showFilters ? (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <SearchInput
        variant="pill"
        className="min-w-0 flex-1 text-sm sm:text-base"
        value={query}
        onChange={(e) => onQueryChange?.(e.target.value)}
        maxLength={SEARCH_MAX_LENGTH}
        placeholder={t('dash.surplus.search')}
      />

      <div className="min-w-0 lg:max-w-[55%]">
        <ScrollRow
          ariaLabel={t('dash.surplus.filters')}
          className="snap-x gap-1.5 px-0.5 py-0.5 sm:gap-2 sm:flex-wrap sm:overflow-visible lg:justify-end"
        >
          {FILTERS.map((filter) => {
            const isActive = isFilterActive(filter);
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={isActive}
                onClick={(event) => {
                  scrollChipIntoView(event);
                  selectFilter(filter);
                }}
                className={`${chip} whitespace-nowrap text-xs sm:text-sm ${
                  isActive
                    ? 'bg-primary text-white'
                    : 'border border-[#E4E7EC] bg-white text-[#475467] hover:border-[#D0D5DD]'
                }`}
              >
                {t(`dash.surplus.kinds.${filter.label}`)}
              </button>
            );
          })}
          <button
            type="button"
            aria-pressed={expiringSoon}
            onClick={(event) => {
              scrollChipIntoView(event);
              onToggleExpiringSoon?.();
            }}
            className={`${chip} whitespace-nowrap text-xs sm:text-sm ${
              expiringSoon
                ? 'bg-amber-500 text-white'
                : 'border border-[#E4E7EC] bg-white text-[#475467] hover:border-[#D0D5DD]'
            }`}
          >
            {t('dash.surplus.expiring')}
          </button>
        </ScrollRow>
      </div>
    </div>
  ) : null}
</div>
  );
};

export default SurplusToolbar;
