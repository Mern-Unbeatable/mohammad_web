import { Link } from 'react-router';
import { Globe, Heart, List, Plus, Store } from 'lucide-react';
import ScrollRow from '@/components/common/scrolls/ScrollRow';
import { SearchInput } from '@/components/form-controls';
import { knownLabel, useT } from '@/i18n';
import { categories } from '@/modules/dash/user/data/marketplace';
import { SEARCH_MAX_LENGTH } from '@/shared/utils/urlFilters';
import {
  CREATE_LISTING_PATH,
  MARKETPLACE_PATH,
  MARKETPLACE_VIEW,
  MY_LISTINGS_PATH,
  SAVED_LISTINGS_PATH,
} from '../../constant/constants';

const actionBtn =
  'inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-[12px] font-semibold transition-colors';

const chip =
  'shrink-0 snap-start whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30';

const MarketplaceToolbar = ({
  query,
  onQueryChange,
  category,
  onCategoryChange,
  activeView = MARKETPLACE_VIEW.BROWSE,
}) => {
  const t = useT();
  const isMine = activeView === MARKETPLACE_VIEW.MINE;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="flex items-center gap-1.5 text-base font-bold text-deep-blue sm:gap-2 sm:text-2xl lg:text-[32px]">
            <Store
              className="h-4 w-4 shrink-0 text-primary sm:h-5 sm:w-5 lg:h-7 lg:w-7"
              aria-hidden="true"
            />
            <span className="truncate sm:whitespace-normal">
              {t('dash.marketplace.title')}
            </span>
          </h1>
          <p className="mt-1 text-[11px] leading-snug text-[#64748B] sm:text-xs md:text-sm">
            {t('dash.marketplace.subtitle')}
          </p>
        </div>

        <div
          className={`grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:gap-2 ${
            isMine ? 'min-[420px]:grid-cols-2' : 'min-[420px]:grid-cols-3'
          }`}
        >
          <Link
            to={MARKETPLACE_PATH}
            aria-current={activeView === MARKETPLACE_VIEW.BROWSE ? 'page' : undefined}
            className={`${actionBtn} justify-center text-xs sm:text-sm ${
              activeView === MARKETPLACE_VIEW.BROWSE
                ? 'bg-secondary text-primary'
                : 'border border-primary/30 text-primary hover:bg-secondary'
            }`}
          >
            <Globe className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{t('dash.marketplace.public')}</span>
          </Link>
          <Link
            to={SAVED_LISTINGS_PATH}
            aria-current={activeView === MARKETPLACE_VIEW.SAVED ? 'page' : undefined}
            className={`${actionBtn} justify-center text-xs sm:text-sm ${
              activeView === MARKETPLACE_VIEW.SAVED
                ? 'bg-pink-secondary text-pink-light'
                : 'border border-pink-light/30 text-pink-light hover:bg-pink-secondary'
            }`}
          >
            <Heart className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{t('dash.marketplace.saved')}</span>
          </Link>
          <Link
            to={MY_LISTINGS_PATH}
            aria-current={isMine ? 'page' : undefined}
            className={`${actionBtn} justify-center text-xs sm:text-sm ${
              isMine
                ? 'bg-green-secondary text-green-primary'
                : 'border border-green-primary/30 text-green-primary hover:bg-green-secondary'
            }`}
          >
            <List className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{t('dash.marketplace.mine')}</span>
          </Link>
          {isMine ? (
            <Link
              to={CREATE_LISTING_PATH}
              className={`${actionBtn} justify-center bg-primary text-xs text-white hover:bg-[#066BB0] sm:text-sm`}
            >
              <Plus className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{t('dash.marketplace.create')}</span>
            </Link>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <SearchInput
          variant="pill"
          className="min-w-0 w-full text-sm sm:text-base"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          maxLength={SEARCH_MAX_LENGTH}
          placeholder={t('dash.marketplace.search')}
        />

        <div className="min-w-0">
          <ScrollRow
            ariaLabel={t('dash.marketplace.filter')}
            className="snap-x gap-1.5 px-0.5 py-0.5 sm:gap-2 sm:flex-wrap sm:overflow-visible lg:flex-nowrap lg:overflow-x-auto"
          >
            {categories.map((item) => {
              const isActive = category === item;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={isActive}
                  onClick={(event) => {
                    event.currentTarget.scrollIntoView({
                      behavior: 'smooth',
                      block: 'nearest',
                      inline: 'center',
                    });
                    onCategoryChange(item);
                  }}
                  className={`${chip} whitespace-nowrap text-xs sm:text-sm ${
                    isActive
                      ? 'bg-[#E67E22] text-white'
                      : 'border border-[#E4E7EC] bg-white text-[#475467] hover:border-[#D0D5DD]'
                  }`}
                >
                  {knownLabel(t, 'dash.marketplace.categories', item)}
                </button>
              );
            })}
          </ScrollRow>
        </div>
      </div>
    </div>
  );
};

export default MarketplaceToolbar;
