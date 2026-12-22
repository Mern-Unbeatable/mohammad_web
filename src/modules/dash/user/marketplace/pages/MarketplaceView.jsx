import Pagination from '@/components/common/Pagination/Pagination';
import ListingCard from '@/components/data-display/ListingCard/ListingCard';
import DashboardPage from '@/components/layout/DashboardPage';
import { useT } from '@/i18n';
import MarketplaceToolbar from '../components/toolbar/MarketplaceToolbar';
import ListingsSection from '../components/listings/ListingsSection';
import { useMarketplaceListings } from '../hooks/useMarketplaceListings';
import { useToggleSaveListing } from '../hooks/useToggleSaveListing';
import { MARKETPLACE_VIEW } from '../constant/constants';

const MarketplaceView = () => {
  const t = useT();
  const browse = useMarketplaceListings();
  const toggleSave = useToggleSaveListing();

  return (
    <div className="bg-gradient-to-tl from-secondary via-white to-pink-secondary/60">

    <DashboardPage>
      <MarketplaceToolbar
        query={browse.query}
        onQueryChange={browse.setQuery}
        category={browse.category}
        onCategoryChange={browse.changeCategory}
        activeView={MARKETPLACE_VIEW.BROWSE}
        />

      <ListingsSection
        title={t('dash.marketplace.featured')}
        loading={browse.loading}
        error={browse.error}
        onRetry={browse.retry}
        cards={browse.cards}
        renderCard={(listing) => (
          <ListingCard
            key={listing.id}
            listing={listing}
            saved={listing.isSaved}
            onToggleSave={toggleSave}
          />
        )}
        emptyTitle={t('dash.marketplace.emptyTitle')}
        emptyText={t('dash.marketplace.emptyText')}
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

export default MarketplaceView;
