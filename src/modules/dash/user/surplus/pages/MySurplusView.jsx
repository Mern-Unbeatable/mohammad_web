import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { Download, Trash2, Upload } from 'lucide-react';
import { toast } from 'react-hot-toast';
import Pagination from '@/components/common/Pagination/Pagination';
import { SearchInput, Select } from '@/components/form-controls';
import DashboardPage from '@/components/layout/DashboardPage';
import { surplusApi } from '@/features/dash/user/surplus';
import SurplusImportReport from '../components/SurplusImportReport';
import SurplusListingsTable from '../components/SurplusListingsTable';
import SurplusTrashModal from '../components/SurplusTrashModal';
import SurplusToolbar from '../components/SurplusToolbar';
import ListingsSection from '../components/listings/ListingsSection';
import { useMySurplus } from '../hooks/useMySurplus';
import {
  SURPLUS_STATUS_OPTIONS,
  SURPLUS_VIEW,
  SUBSCRIPTION_PATH,
  SUBSCRIPTION_REQUIRED_CODE,
} from '../constant/constants';

const MySurplusView = () => {
  const mine = useMySurplus();
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [importing, setImporting] = useState(false);
  const [importReport, setImportReport] = useState(null);
  const [trashOpen, setTrashOpen] = useState(false);

  const downloadTemplate = async () => {
    try {
      await surplusApi.downloadImportTemplate();
    } catch (err) {
      toast.error(surplusApi.getApiErrorMessage(err, 'Failed to download template'));
    }
  };

  const onPickFile = () => fileRef.current?.click();

  const onFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || importing) return;

    setImporting(true);
    setImportReport(null);
    try {
      const report = await surplusApi.importListings(file);
      setImportReport(report);
      const created = report?.created ?? 0;
      const dups = report?.skippedDuplicates ?? 0;
      const invalid = report?.invalid ?? 0;
      if (created > 0 && dups === 0 && invalid === 0) {
        toast.success(
          created === 1 ? '1 listing imported' : `${created} listings imported`,
        );
      } else if (created > 0) {
        toast.success(
          `${created} imported · ${dups} duplicate${dups === 1 ? '' : 's'} skipped · ${invalid} invalid`,
        );
      } else {
        toast.error('No listings imported — see the report below');
      }
      // Import creates many rows outside createListing — refresh the mine cache once.
      mine.retry?.();
    } catch (err) {
      if (err?.code === SUBSCRIPTION_REQUIRED_CODE || err?.status === 403) {
        toast.error('An active subscription is required to import surplus listings.');
        navigate(SUBSCRIPTION_PATH);
        return;
      }
      toast.error(surplusApi.getApiErrorMessage(err, 'Import failed'));
    } finally {
      setImporting(false);
    }
  };

  return (
    <DashboardPage>
      <SurplusToolbar activeView={SURPLUS_VIEW.MINE} showFilters={false} />

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-[1fr_180px]">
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
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTrashOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E7EC] px-3 py-2 text-[12px] font-semibold text-[#475467] hover:bg-[#F9FAFB]"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden />
            Trash
          </button>
          <button
            type="button"
            onClick={downloadTemplate}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E7EC] px-3 py-2 text-[12px] font-semibold text-deep-blue hover:bg-[#F9FAFB]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden />
            Template
          </button>
          <button
            type="button"
            onClick={onPickFile}
            disabled={importing}
            className="inline-flex items-center gap-1.5 rounded-md border border-primary/30 bg-secondary px-3 py-2 text-[12px] font-semibold text-primary hover:bg-secondary/80 disabled:opacity-60"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden />
            {importing ? 'Importing…' : 'Import Excel/CSV'}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
            className="hidden"
            onChange={onFileChange}
          />
        </div>
      </div>

      <SurplusImportReport
        report={importReport}
        onDismiss={() => setImportReport(null)}
      />

      <ListingsSection
        title="My surplus listings"
        loading={mine.loading}
        error={null}
        items={mine.cards}
        renderTable={({ loading, items }) => (
          <SurplusListingsTable
            listings={items}
            loading={loading}
            variant="mine"
            onEdit={mine.editListing}
            onDelete={mine.requestDelete}
            onFulfill={mine.markFulfilled}
          />
        )}
        emptyTitle="No listings yet"
        emptyText="Post surplus products or import from Excel/CSV."
      >
        <Pagination
          page={mine.page}
          totalPages={mine.totalPages}
          onPageChange={mine.changePage}
          className="mt-8"
        />
      </ListingsSection>

      {mine.pendingDelete ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-lg">
            <h3 className="text-[16px] font-bold text-deep-blue">Move to trash?</h3>
            <p className="mt-2 text-[14px] text-[#64748B]">
              “{mine.pendingDelete.title}” will be hidden from My listings and the
              marketplace. You can restore it later from Trash.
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
                {mine.deleting ? 'Moving…' : 'Move to trash'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <SurplusTrashModal
        open={trashOpen}
        onClose={() => setTrashOpen(false)}
      />
    </DashboardPage>
  );
};

export default MySurplusView;
