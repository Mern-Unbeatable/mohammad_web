import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Trash2, Upload } from 'lucide-react';
import { toast } from 'react-hot-toast';
import Pagination from '@/components/common/Pagination/Pagination';
import { SearchInput, Select } from '@/components/form-controls';
import DashboardPage from '@/components/layout/DashboardPage';
import { surplusApi } from '@/features/dash/user/surplus';
import SurplusImportModal from '../components/SurplusImportModal';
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
import { knownLabel, uiText, useT } from '@/i18n';

const MySurplusView = () => {
  const t = useT();
  const mine = useMySurplus();
  const navigate = useNavigate();
  const [importOpen, setImportOpen] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importReport, setImportReport] = useState(null);
  const [trashOpen, setTrashOpen] = useState(false);

  const onImportFile = async (file) => {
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
          created === 1
            ? uiText('dash.surplus.importedOne')
            : uiText('dash.surplus.importedOther', { count: created }),
        );
      } else if (created > 0) {
        toast.success(
          uiText('dash.surplus.importedMixed', {
            created,
            dups,
            dupWord: uiText(dups === 1 ? 'dash.surplus.duplicateOne' : 'dash.surplus.duplicateOther'),
            invalid,
          }),
        );
      } else {
        toast.error(uiText('dash.surplus.importNone'));
      }
      mine.retry?.();
      setImportOpen(false);
    } catch (err) {
      if (err?.code === SUBSCRIPTION_REQUIRED_CODE || err?.status === 403) {
        toast.error(uiText('dash.surplus.importNeedPlan'));
        setImportOpen(false);
        navigate(SUBSCRIPTION_PATH);
        return;
      }
      toast.error(surplusApi.getApiErrorMessage(err, uiText('dash.surplus.importFailed')));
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
            placeholder={t('dash.surplus.searchMine')}
          />
          <Select
            value={mine.status}
            onChange={(e) => mine.setStatus(e.target.value)}
            aria-label={t('dash.surplus.filterStatus')}
          >
            {SURPLUS_STATUS_OPTIONS.map((option) => (
              <option key={option.value || 'all'} value={option.value}>
                {option.value
                  ? knownLabel(t, 'dash.surplus.statuses', option.label)
                  : knownLabel(t, 'dash.surplus.kinds', option.label)}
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
            {t('dash.surplus.trash')}
          </button>
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-primary/30 bg-secondary px-3 py-2 text-[12px] font-semibold text-primary hover:bg-secondary/80"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden />
            {t('dash.surplus.importFile')}
          </button>
        </div>
      </div>

      <SurplusImportReport
        report={importReport}
        onDismiss={() => setImportReport(null)}
      />

      <ListingsSection
        title={t('dash.surplus.mySurplus')}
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
        emptyTitle={t('dash.surplus.mineEmptyTitle')}
        emptyText={t('dash.surplus.mineEmptyText')}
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
            <h3 className="text-[16px] font-bold text-deep-blue">{t('dash.surplus.trashTitle')}</h3>
            <p className="mt-2 text-[14px] text-[#64748B]">
              {t('dash.surplus.trashBody', { title: mine.pendingDelete.title })}
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={mine.cancelDelete}
                disabled={mine.deleting}
                className="rounded-md border border-[#E4E7EC] px-3 py-2 text-[13px] font-semibold text-[#475467]"
              >
                {t('dash.common.cancel')}
              </button>
              <button
                type="button"
                onClick={mine.confirmDelete}
                disabled={mine.deleting}
                className="rounded-md bg-red-600 px-3 py-2 text-[13px] font-semibold text-white disabled:opacity-60"
              >
                {mine.deleting ? t('dash.surplus.moving') : t('dash.surplus.moveTrash')}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <SurplusImportModal
        open={importOpen}
        onClose={() => {
          if (!importing) setImportOpen(false);
        }}
        importing={importing}
        onImportFile={onImportFile}
      />

      <SurplusTrashModal
        open={trashOpen}
        onClose={() => setTrashOpen(false)}
      />
    </DashboardPage>
  );
};

export default MySurplusView;
