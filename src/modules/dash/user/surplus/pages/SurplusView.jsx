import Pagination from '@/components/common/Pagination/Pagination';
import DashboardPage from '@/components/layout/DashboardPage';
import { useT } from '@/i18n';
import SurplusCard from '../components/SurplusCard';
import SurplusCardSkeleton from '../components/SurplusCardSkeleton';
import SurplusToolbar from '../components/SurplusToolbar';
import ListingsSection from '../components/listings/ListingsSection';
import { useSurplusListings } from '../hooks/useSurplusListings';
import { useToggleSaveListing } from '../hooks/useToggleSaveListing';
import { LISTINGS_GRID_CLASS, SURPLUS_VIEW } from '../constant/constants';

const SurplusView = () => {
  const t = useT();
  const browse = useSurplusListings();
  const toggleSave = useToggleSaveListing();

  return (
    <div className="bg-gradient-to-r from-secondary via-white to-pink-secondary/60">
    <DashboardPage>
      <SurplusToolbar
        query={browse.query}
        onQueryChange={browse.setQuery}
        kind={browse.kind}
        onKindChange={browse.changeKind}
        pricingType={browse.pricingType}
        onPricingChange={browse.changePricingType}
        expiringSoon={browse.expiringSoon}
        onToggleExpiringSoon={browse.toggleExpiringSoon}
        activeView={SURPLUS_VIEW.BROWSE}
        />

      <ListingsSection
        title={t('dash.surplus.available')}
        loading={browse.loading}
        error={browse.error}
        onRetry={browse.retry}
        items={browse.cards}
        renderList={({ loading, items }) =>
          loading ? (
            <SurplusCardSkeleton />
          ) : (
            <div className={LISTINGS_GRID_CLASS}>
              {items.map((listing) => (
                <SurplusCard
                  key={listing.id}
                  listing={listing}
                  saved={listing.isSaved}
                  onToggleSave={toggleSave}
                />
              ))}
            </div>
          )
        }
        emptyTitle={t('dash.surplus.emptyTitle')}
        emptyText={t('dash.surplus.emptyText')}
        >
        <Pagination
          page={browse.page}
          totalPages={browse.totalPages}
          onPageChange={browse.changePage}
          className="mt-8"
          />
      </ListingsSection>
    </DashboardPage>
    </div>
  );
};

export default SurplusView;
