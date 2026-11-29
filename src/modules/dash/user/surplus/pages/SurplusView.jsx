import Pagination from '@/components/common/Pagination/Pagination';
import DashboardPage from '@/components/layout/DashboardPage';
import SurplusCard from '../components/SurplusCard';
import SurplusToolbar from '../components/SurplusToolbar';
import ListingsSection from '../components/listings/ListingsSection';
import { useSurplusListings } from '../hooks/useSurplusListings';
import { useToggleSaveListing } from '../hooks/useToggleSaveListing';
import { SURPLUS_VIEW } from '../constant/constants';

const SurplusView = () => {
  const browse = useSurplusListings();
  const toggleSave = useToggleSaveListing();

  return (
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
        title="Available surplus"
        loading={browse.loading}
        error={browse.error}
        onRetry={browse.retry}
        cards={browse.cards}
        renderCard={(listing) => (
          <SurplusCard
            key={listing.id}
            listing={listing}
            saved={listing.isSaved}
            onToggleSave={toggleSave}
          />
        )}
        emptyTitle="No surplus listings found"
        emptyText="Try a different search or filter."
      >
        <Pagination
          page={browse.page}
          totalPages={browse.totalPages}
          onPageChange={browse.changePage}
          className="mt-8"
        />
      </ListingsSection>
    </DashboardPage>
  );
};

export default SurplusView;
