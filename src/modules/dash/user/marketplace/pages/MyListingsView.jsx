import ListingCard from '@/components/data-display/ListingCard/ListingCard';
import DashboardPage from '@/components/layout/DashboardPage';
import MarketplaceToolbar from '../components/toolbar/MarketplaceToolbar';
import ListingsSection from '../components/listings/ListingsSection';
import DeleteListingModal from '@/components/modals/marketplace/DeleteListingModal';
import { useMyListings } from '../hooks/useMyListings';
import { MARKETPLACE_VIEW } from '../constant/constants';
import { useT } from '@/i18n';

const MyListingsView = () => {
  const t = useT();
  const mine = useMyListings();

  return (
    <DashboardPage>
      <MarketplaceToolbar
        query={mine.query}
        onQueryChange={mine.setQuery}
        category={mine.category}
        onCategoryChange={mine.setCategory}
        activeView={MARKETPLACE_VIEW.MINE}
      />

      <ListingsSection
        title={t('dash.marketplace.myListings')}
        loading={mine.loading}
        cards={mine.cards}
        renderCard={(listing) => (
          <ListingCard
            key={listing.id}
            listing={listing}
            variant="mine"
            onEdit={mine.editListing}
            onDelete={mine.deleting ? undefined : mine.requestDelete}
          />
        )}
        emptyTitle={t('dash.marketplace.mineEmptyTitle')}
        emptyText={t('dash.marketplace.mineEmptyText')}
      />

      <DeleteListingModal
        listing={mine.pendingDelete}
        deleting={mine.deleting}
        onClose={mine.cancelDelete}
        onConfirm={mine.confirmDelete}
      />
    </DashboardPage>
  );
};

export default MyListingsView;
