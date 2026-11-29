import { SearchInput, Select } from '@/components/form-controls';
import DashboardPage from '@/components/layout/DashboardPage';
import SurplusCard from '../components/SurplusCard';
import SurplusToolbar from '../components/SurplusToolbar';
import ListingsSection from '../components/listings/ListingsSection';
import { useMySurplus } from '../hooks/useMySurplus';
import { SURPLUS_STATUS_OPTIONS, SURPLUS_VIEW } from '../constant/constants';

const MySurplusView = () => {
  const mine = useMySurplus();

  return (
    <DashboardPage>
      <SurplusToolbar activeView={SURPLUS_VIEW.MINE} showFilters={false} />

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_180px]">
        <SearchInput
          value={mine.query}
          onChange={(e) => mine.setQuery(e.target.value)}
          placeholder="Search your listings…"
        />
        <Select
          value={mine.status}
          onChange={(e) => mine.setStatus(e.target.value)}
          aria-label="Filter by status"
        >
          {SURPLUS_STATUS_OPTIONS.map((option) => (
            <option key={option.value || 'all'} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>

      <ListingsSection
        title="My surplus listings"
        loading={mine.loading}
        error={null}
        cards={mine.cards}
        renderCard={(listing) => (
          <SurplusCard
            key={listing.id}
            listing={listing}
            variant="mine"
            onEdit={mine.editListing}
            onDelete={mine.requestDelete}
            onFulfill={mine.markFulfilled}
          />
        )}
        emptyTitle="No listings yet"
        emptyText="Post surplus products your laboratory can share."
      />

      {mine.pendingDelete ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-lg">
            <h3 className="text-[16px] font-bold text-deep-blue">Remove listing?</h3>
            <p className="mt-2 text-[14px] text-[#64748B]">
              “{mine.pendingDelete.title}” will be removed from the marketplace.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={mine.cancelDelete}
                disabled={mine.deleting}
                className="rounded-md border border-[#E4E7EC] px-3 py-2 text-[13px] font-semibold text-[#475467]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={mine.confirmDelete}
                disabled={mine.deleting}
                className="rounded-md bg-red-600 px-3 py-2 text-[13px] font-semibold text-white disabled:opacity-60"
              >
                {mine.deleting ? 'Removing…' : 'Remove'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </DashboardPage>
  );
};

export default MySurplusView;
