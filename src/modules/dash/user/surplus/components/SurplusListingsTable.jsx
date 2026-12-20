import { Link } from 'react-router';
import { CheckCircle2, Heart, Pencil, Trash2 } from 'lucide-react';
import Skeleton from '@/components/loader/common/Skeleton';
import SurplusExpiryBadge from './SurplusExpiryBadge';
import { surplusDetailPath } from '../constant/constants';
import { knownLabel, useT } from '@/i18n';

const thClass = 'px-3 py-3 text-left font-semibold align-middle';
const tdClass = 'px-3 py-3 align-middle';

const SurplusTableSkeleton = ({ rows = 6, mine = false }) => {
  const t = useT();
  return (
  <div
    className="overflow-hidden rounded-xl border border-[#E4E7EC] bg-white"
    aria-busy="true"
    aria-label={t('dash.surplus.loading')}
  >
    <table className="w-full table-fixed text-left text-[13px]">
      <colgroup>
        <col className="w-[7.5rem]" />
        <col />
        <col className="w-[7.5rem]" />
        <col className="w-[3.5rem]" />
        <col className="w-[4.5rem]" />
        <col className="w-[9.5rem]" />
        <col className="w-[5.5rem]" />
        <col className="w-[7rem]" />
      </colgroup>
      <thead className="bg-[#F9FAFB] text-[11px] uppercase tracking-wide text-[#98A2B3]">
        <tr>
          <th className={thClass}>{t('dash.surplus.refCol')}</th>
          <th className={thClass}>{t('dash.surplus.product')}</th>
          <th className={thClass}>{t('dash.surplus.kind')}</th>
          <th className={`${thClass} text-right`}>{t('dash.surplus.qty')}</th>
          <th className={`${thClass} text-right`}>{t('dash.surplus.priceCol')}</th>
          <th className={thClass}>{t('dash.surplus.expiry')}</th>
          {mine ? <th className={thClass}>{t('dash.surplus.status')}</th> : (
            <th className={thClass}>{t('dash.surplus.laboratory')}</th>
          )}
          <th className={`${thClass} text-right`}>{t('dash.surplus.actions')}</th>
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }, (_, i) => (
          <tr key={i} className="border-t border-[#EEF2F6]">
            <td className={tdClass}><Skeleton className="h-3.5 w-16" /></td>
            <td className={tdClass}><Skeleton className="h-3.5 w-40 max-w-full" /></td>
            <td className={tdClass}><Skeleton className="h-5 w-16" rounded="full" /></td>
            <td className={`${tdClass} text-right`}><Skeleton className="ml-auto h-3.5 w-6" /></td>
            <td className={`${tdClass} text-right`}><Skeleton className="ml-auto h-3.5 w-10" /></td>
            <td className={tdClass}><Skeleton className="h-6 w-24" rounded="lg" /></td>
            <td className={tdClass}><Skeleton className="h-3.5 w-14" /></td>
            <td className={tdClass}><Skeleton className="ml-auto h-8 w-16" rounded="md" /></td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
  );
};

const kindChipClass = (kind) => {
  const key = String(kind || '').toUpperCase().replace(/\s+/g, '_');
  if (key === 'LOOKING_FOR' || kind === 'Looking For') {
    return 'bg-secondary text-primary';
  }
  return 'bg-[#FEF3C7] text-[#B45309]';
};

/**
 * Table layout for browse / my surplus (no images).
 * `variant`: `browse` | `mine`
 */
const SurplusListingsTable = ({
  listings = [],
  loading = false,
  variant = 'browse',
  saved = false,
  onToggleSave,
  onEdit,
  onDelete,
  onFulfill,
}) => {
  const t = useT();
  const mine = variant === 'mine';

  if (loading) return <SurplusTableSkeleton mine={mine} />;

  return (
    <div className="overflow-x-auto overflow-hidden rounded-xl border border-[#E4E7EC] bg-white">
      <table className="w-full min-w-[52rem] table-fixed text-left text-[13px]">
        <colgroup>
          <col className="w-[7.5rem]" />
          <col />
          <col className="w-[7.5rem]" />
          <col className="w-[3.5rem]" />
          <col className="w-[4.5rem]" />
          <col className="w-[9.5rem]" />
          <col className="w-[5.5rem]" />
          <col className="w-[7rem]" />
        </colgroup>
        <thead className="bg-[#F9FAFB] text-[11px] uppercase tracking-wide text-[#98A2B3]">
          <tr>
            <th className={thClass}>{t('dash.surplus.refCol')}</th>
            <th className={thClass}>{t('dash.surplus.product')}</th>
            <th className={thClass}>{t('dash.surplus.kind')}</th>
            <th className={`${thClass} text-right`}>{t('dash.surplus.qty')}</th>
            <th className={`${thClass} text-right`}>{t('dash.surplus.priceCol')}</th>
            <th className={thClass}>{t('dash.surplus.expiry')}</th>
            {mine ? (
              <th className={thClass}>{t('dash.surplus.status')}</th>
            ) : (
              <th className={thClass}>{t('dash.surplus.laboratory')}</th>
            )}
            <th className={`${thClass} text-right`}>{t('dash.surplus.actions')}</th>
          </tr>
        </thead>
        <tbody>
          {listings.map((listing) => {
            const href = surplusDetailPath(listing.id);
            const owner = listing.owner || {};
            return (
              <tr key={listing.id} className="border-t border-[#EEF2F6] hover:bg-[#F9FAFB]/">
                <td className={`${tdClass} truncate font-mono text-[12px] text-[#475467]`}>
                  {listing.supplierReference || '—'}
                </td>
                <td className={tdClass}>
                  <Link
                    to={href}
                    className="line-clamp-2 font-semibold text-deep-blue hover:text-primary"
                  >
                    {listing.title}
                  </Link>
                  <p className="mt-0.5 truncate text-[11px] text-[#98A2B3]">
                    {listing.description || '—'}
                  </p>
                </td>
                <td className={tdClass}>
                  <span
                    className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold ${kindChipClass(listing.kind)}`}
                  >
                    {knownLabel(t, 'dash.surplus.kinds', listing.kind)}
                  </span>
                </td>
                <td className={`${tdClass} text-right tabular-nums text-[#475467]`}>
                  {listing.quantity}
                </td>
                <td className={`${tdClass} text-right whitespace-nowrap font-semibold text-green-primary`}>
                  {listing.priceLabel === 'Free' ? t('dash.surplus.free') : listing.priceLabel}
                </td>
                <td className={tdClass}>
                  {listing.expiryLabel ? (
                    <SurplusExpiryBadge
                      expiryLabel={listing.expiryLabel}
                      isExpiringSoon={listing.isExpiringSoon}
                      daysUntilExpiry={listing.daysUntilExpiry}
                      className="whitespace-nowrap"
                    />
                  ) : (
                    <span className="text-[#98A2B3]">—</span>
                  )}
                </td>
                {mine ? (
                  <td className={`${tdClass} whitespace-nowrap text-[#475467]`}>
                    {knownLabel(t, 'dash.surplus.statuses', listing.statusLabel)}
                  </td>
                ) : (
                  <td className={tdClass}>
                    <p className="truncate font-medium text-deep-blue">{owner.name}</p>
                    {owner.company ? (
                      <p className="truncate text-[11px] text-[#98A2B3]">{owner.company}</p>
                    ) : null}
                  </td>
                )}
                <td className={tdClass}>
                  <div className="flex items-center justify-end gap-0.5">
                    {mine ? (
                      <>
                        {listing.status === 'ACTIVE' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => onEdit?.(listing.id)}
                              aria-label={t('dash.surplus.editNamed', { title: listing.title })}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-primary hover:bg-secondary"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onFulfill?.(listing.id)}
                              aria-label={t('dash.surplus.fulfillNamed', { title: listing.title })}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-green-primary hover:bg-green-secondary"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </button>
                          </>
                        ) : null}
                        {listing.status !== 'REMOVED' ? (
                          <button
                            type="button"
                            onClick={() => onDelete?.(listing.id)}
                            aria-label={t('dash.surplus.removeNamed', { title: listing.title })}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        ) : null}
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onToggleSave?.(listing.id)}
                        aria-label={
                          (saved || listing.isSaved)
                            ? t('dash.common.removeSaved')
                            : t('dash.common.saveListing')
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-pink-light hover:bg-pink-secondary"
                      >
                        <Heart
                          className={`h-4 w-4 ${(saved || listing.isSaved) ? 'fill-current' : ''}`}
                        />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default SurplusListingsTable;
export { SurplusTableSkeleton };
