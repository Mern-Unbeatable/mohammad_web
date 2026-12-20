import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Trash2, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useDispatch, useSelector } from 'react-redux';
import Skeleton from '@/components/loader/common/Skeleton';
import {
  fetchTrashListingsCache,
  purgeListings,
  toSurplusCardModel,
  updateListing,
} from '@/features/dash/user/surplus';
import { knownLabel, uiText, useT } from '@/i18n';

const TrashTableSkeleton = () => (
  <div className="space-y-2" aria-busy="true">
    {Array.from({ length: 4 }, (_, i) => (
      <div key={i} className="flex items-center gap-3 rounded-lg border border-[#EEF2F6] px-3 py-3">
        <Skeleton className="h-4 w-4" rounded="sm" />
        <Skeleton className="h-3.5 w-16" />
        <Skeleton className="h-3.5 flex-1" />
        <Skeleton className="h-8 w-20" rounded="md" />
      </div>
    ))}
  </div>
);

/**
 * Soft-deleted surplus listings. Trash rows live in Redux — first open loads
 * once; restore / permanent delete update the cache locally.
 */
const SurplusTrashModal = ({ open, onClose }) => {
  const t = useT();
  const dispatch = useDispatch();
  const { trashListings, trashLoading, trashLoaded, purging } = useSelector(
    (state) => state.userSurplus,
  );
  const items = useMemo(
    () => (trashListings || []).map(toSurplusCardModel).filter(Boolean),
    [trashListings],
  );

  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [restoringIds, setRestoringIds] = useState(() => new Set());
  const [confirmPurgeOpen, setConfirmPurgeOpen] = useState(false);

  const confirmPurgeOpenRef = useRef(false);
  const onCloseRef = useRef(onClose);
  const trashLoadedRef = useRef(trashLoaded);
  const selectAllRef = useRef(null);

  confirmPurgeOpenRef.current = confirmPurgeOpen;
  onCloseRef.current = onClose;
  trashLoadedRef.current = trashLoaded;

  const handleClose = useCallback(() => {
    onCloseRef.current?.();
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    setConfirmPurgeOpen(false);
    setSelectedIds(new Set());
    if (!trashLoadedRef.current) {
      dispatch(fetchTrashListingsCache());
    }

    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (confirmPurgeOpenRef.current) {
        setConfirmPurgeOpen(false);
        return;
      }
      handleClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, dispatch, handleClose]);

  const allSelected = items.length > 0 && selectedIds.size === items.length;
  const someSelected = selectedIds.size > 0 && selectedIds.size < items.length;
  const selectedCount = selectedIds.size;
  const selectedListings = useMemo(
    () => items.filter((row) => selectedIds.has(row.id)),
    [items, selectedIds],
  );

  useEffect(() => {
    if (!selectAllRef.current) return;
    selectAllRef.current.indeterminate = someSelected;
  }, [someSelected, items.length, trashLoading]);

  if (!open) return null;

  const loading = trashLoading && !trashLoaded;

  const toggleOne = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
      return;
    }
    setSelectedIds(new Set(items.map((row) => row.id)));
  };

  const restore = async (listing) => {
    if (!listing?.id || purging || restoringIds.has(listing.id)) return;
    setRestoringIds((prev) => new Set(prev).add(listing.id));
    const result = await dispatch(
      updateListing({ listingId: listing.id, payload: { status: 'ACTIVE' } }),
    );
    setRestoringIds((prev) => {
      const next = new Set(prev);
      next.delete(listing.id);
      return next;
    });
    if (updateListing.fulfilled.match(result)) {
      toast.success(uiText('dash.surplus.restored'));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(listing.id);
        return next;
      });
      return;
    }
    const message =
      typeof result.payload === 'string'
        ? result.payload
        : result.payload?.message || uiText('dash.surplus.restoreFailed');
    toast.error(message);
  };

  const confirmBulkPurge = async () => {
    if (!selectedCount || purging) return;
    const ids = [...selectedIds];
    const result = await dispatch(purgeListings(ids));
    if (purgeListings.fulfilled.match(result)) {
      const succeeded = result.payload?.succeeded?.length || 0;
      const failed = result.payload?.failed?.length || 0;
      setSelectedIds(new Set());
      if (succeeded) {
        toast.success(
          succeeded === 1
            ? uiText('dash.surplus.purgedOne')
            : uiText('dash.surplus.purgedOther', { count: succeeded }),
        );
      }
      if (failed) {
        toast.error(
          failed === 1
            ? uiText('dash.surplus.purgeFailOne')
            : uiText('dash.surplus.purgeFailOther', { count: failed }),
        );
      }
      setConfirmPurgeOpen(false);
      return;
    }
    toast.error(
      typeof result.payload === 'string'
        ? result.payload
        : uiText('dash.surplus.purgeFailed'),
    );
    setConfirmPurgeOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="surplus-trash-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-lg">
        <div className="flex items-start justify-between gap-3 border-b border-[#E4E7EC] px-5 py-4">
          <div>
            <h3
              id="surplus-trash-title"
              className="flex items-center gap-2 text-[16px] font-bold text-deep-blue"
            >
              <Trash2 className="h-4 w-4 text-[#98A2B3]" aria-hidden />
              {t('dash.surplus.trash')}
            </h3>
            <p className="mt-1 text-[13px] text-[#64748B]">
              {t('dash.surplus.trashHint')}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={t('dash.surplus.closeTrash')}
            className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F2F4F7]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {loading ? (
            <TrashTableSkeleton />
          ) : items.length === 0 ? (
            <p className="py-8 text-center text-[14px] text-[#64748B]">{t('dash.surplus.trashEmpty')}</p>
          ) : (
            <div className="overflow-hidden rounded-lg border border-[#E4E7EC]">
              <div className="flex flex-wrap items-center gap-3 border-b border-[#EEF2F6] bg-[#F9FAFB] px-3 py-2.5">
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    ref={selectAllRef}
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleAll}
                    disabled={purging}
                    className="h-4 w-4 rounded border-[#D0D5DD] text-primary focus:ring-primary"
                    aria-label={allSelected ? t('dash.surplus.deselectAll') : t('dash.surplus.selectAll')}
                  />
                  <span className="text-[12px] font-semibold text-[#475467]">
                    {selectedCount > 0 ? t('dash.surplus.selectedCount', { count: selectedCount }) : t('dash.surplus.select')}
                  </span>
                </label>
                {selectedCount > 0 ? (
                  <button
                    type="button"
                    onClick={() => setConfirmPurgeOpen(true)}
                    disabled={purging}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-red-200 bg-white px-3 py-1.5 text-[12px] font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden />
                    {t('dash.surplus.deletePermanent')}
                  </button>
                ) : null}
              </div>

              <ul className="divide-y divide-[#EEF2F6]">
                {items.map((listing) => {
                  const checked = selectedIds.has(listing.id);
                  const restoring = restoringIds.has(listing.id);
                  return (
                    <li
                      key={listing.id}
                      className={`flex flex-col gap-3 px-3 py-3 sm:flex-row sm:items-center sm:justify-between ${
                        checked ? 'bg-[#F0F7FF]' : ''
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleOne(listing.id)}
                          disabled={purging}
                          className="mt-1 h-4 w-4 shrink-0 rounded border-[#D0D5DD] text-primary focus:ring-primary"
                          aria-label={t('dash.surplus.selectNamed', { title: listing.title })}
                        />
                        <div className="min-w-0">
                          <p className="font-mono text-[11px] text-[#98A2B3]">
                            {listing.supplierReference || '—'}
                          </p>
                          <p className="truncate text-[14px] font-semibold text-deep-blue">
                            {listing.title}
                          </p>
                          <p className="mt-0.5 text-[12px] text-[#64748B]">
                            {knownLabel(t, 'dash.surplus.kinds', listing.kind)} · {t('dash.surplus.qtyLine', { quantity: listing.quantity })} · {listing.priceLabel === 'Free' ? t('dash.surplus.free') : listing.priceLabel}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => restore(listing)}
                        disabled={restoring || purging}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 self-end rounded-md border border-primary/30 px-3 py-2 text-[12px] font-semibold text-primary hover:bg-secondary disabled:opacity-60 sm:self-auto"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                        {restoring ? t('dash.surplus.restoring') : t('dash.surplus.restore')}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-[#E4E7EC] px-5 py-3">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-md border border-[#E4E7EC] px-3 py-2 text-[13px] font-semibold text-[#475467] hover:bg-[#F9FAFB]"
          >
            {t('dash.common.close')}
          </button>
        </div>
      </div>

      {confirmPurgeOpen ? (
        <div
          className="absolute inset-0 z-10 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="surplus-purge-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !purging) setConfirmPurgeOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-lg">
            <h3 id="surplus-purge-title" className="text-[16px] font-bold text-deep-blue">
              {t('dash.surplus.purgeTitle')}
            </h3>
            <p className="mt-2 text-[14px] text-[#64748B]">
              {selectedCount === 1
                ? t('dash.surplus.purgeOne', { title: selectedListings[0]?.title || t('dash.surplus.thisListing') })
                : t('dash.surplus.purgeOther', { count: selectedCount })}
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmPurgeOpen(false)}
                disabled={purging}
                className="rounded-md border border-[#E4E7EC] px-3 py-2 text-[13px] font-semibold text-[#475467]"
              >
                {t('dash.common.cancel')}
              </button>
              <button
                type="button"
                onClick={confirmBulkPurge}
                disabled={purging}
                className="rounded-md bg-red-600 px-3 py-2 text-[13px] font-semibold text-white disabled:opacity-60"
              >
                {purging ? t('dash.profile.deleting') : t('dash.surplus.deletePermanent')}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default SurplusTrashModal;
