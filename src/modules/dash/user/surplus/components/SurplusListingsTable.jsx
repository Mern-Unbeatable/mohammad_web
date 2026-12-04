import { Link } from 'react-router';
import { CheckCircle2, Heart, Pencil, Trash2 } from 'lucide-react';
import Skeleton from '@/components/loader/common/Skeleton';
import SurplusExpiryBadge from './SurplusExpiryBadge';
import { surplusDetailPath } from '../constant/constants';

const SurplusTableSkeleton = ({ rows = 6, mine = false }) => (
  <div
    className="overflow-hidden rounded-xl border border-[#E4E7EC] bg-white"
    aria-busy="true"
    aria-label="Loading surplus listings"
  >
    <table className="min-w-full text-left text-[13px]">
      <thead className="bg-[#F9FAFB] text-[11px] uppercase tracking-wide text-[#98A2B3]">
        <tr>
          <th className="px-4 py-3 font-semibold">Ref</th>
          <th className="px-4 py-3 font-semibold">Product</th>
          <th className="px-4 py-3 font-semibold">Kind</th>
          <th className="px-4 py-3 font-semibold">Qty</th>
          <th className="px-4 py-3 font-semibold">Price</th>
          <th className="px-4 py-3 font-semibold">Expiry</th>
          {mine ? <th className="px-4 py-3 font-semibold">Status</th> : (
            <th className="px-4 py-3 font-semibold">Laboratory</th>
          )}
          <th className="px-4 py-3 text-right font-semibold">Actions</th>
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }, (_, i) => (
          <tr key={i} className="border-t border-[#EEF2F6]">
            <td className="px-4 py-3"><Skeleton className="h-3.5 w-16" /></td>
            <td className="px-4 py-3"><Skeleton className="h-3.5 w-40 max-w-full" /></td>
            <td className="px-4 py-3"><Skeleton className="h-3.5 w-16" /></td>
            <td className="px-4 py-3"><Skeleton className="h-3.5 w-8" /></td>
            <td className="px-4 py-3"><Skeleton className="h-3.5 w-14" /></td>
            <td className="px-4 py-3"><Skeleton className="h-6 w-24" rounded="lg" /></td>
            <td className="px-4 py-3"><Skeleton className="h-3.5 w-20" /></td>
            <td className="px-4 py-3"><Skeleton className="ml-auto h-8 w-16" rounded="md" /></td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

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
  const mine = variant === 'mine';

  if (loading) return <SurplusTableSkeleton mine={mine} />;

  return (
    <div className="overflow-x-auto overflow-hidden rounded-xl border border-[#E4E7EC] bg-white">
      <table className="min-w-full text-left text-[13px]">
        <thead className="bg-[#F9FAFB] text-[11px] uppercase tracking-wide text-[#98A2B3]">
          <tr>
            <th className="px-4 py-3 font-semibold">Ref</th>
            <th className="px-4 py-3 font-semibold">Product</th>
            <th className="px-4 py-3 font-semibold">Kind</th>
            <th className="px-4 py-3 font-semibold">Qty</th>
            <th className="px-4 py-3 font-semibold">Price</th>
            <th className="px-4 py-3 font-semibold">Expiry</th>
            {mine ? (
              <th className="px-4 py-3 font-semibold">Status</th>
            ) : (
              <th className="px-4 py-3 font-semibold">Laboratory</th>
            )}
            <th className="px-4 py-3 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {listings.map((listing) => {
            const href = surplusDetailPath(listing.id);
            const owner = listing.owner || {};
            return (
              <tr key={listing.id} className="border-t border-[#EEF2F6] hover:bg-[#F9FAFB]/">
                <td className="px-4 py-3 font-mono text-[12px] text-[#475467]">
                  {listing.supplierReference || '—'}
                </td>
                <td className="px-4 py-3">
                  <Link
                    to={href}
                    className="line-clamp-2 font-semibold text-deep-blue hover:text-primary"
                  >
                    {listing.title}
                  </Link>
                  {listing.description ? (
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-[#98A2B3]">
                      {listing.description}
                    </p>
                  ) : null}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${kindChipClass(listing.kind)}`}
                  >
                    {listing.kind}
                  </span>
                </td>
                <td className="px-4 py-3 text-[#475467]">{listing.quantity}</td>
                <td className="px-4 py-3 font-semibold text-green-primary">
                  {listing.priceLabel}
                </td>
                <td className="px-4 py-3">
                  {listing.expiryLabel ? (
                    <SurplusExpiryBadge
                      expiryLabel={listing.expiryLabel}
                      isExpiringSoon={listing.isExpiringSoon}
                      daysUntilExpiry={listing.daysUntilExpiry}
                      className="w-auto whitespace-nowrap"
                    />
                  ) : (
                    <span className="text-[#98A2B3]">—</span>
                  )}
                </td>
                {mine ? (
                  <td className="px-4 py-3 text-[#475467]">{listing.statusLabel}</td>
                ) : (
                  <td className="px-4 py-3">
                    <p className="truncate font-medium text-deep-blue">{owner.name}</p>
                    {owner.company ? (
                      <p className="truncate text-[11px] text-[#98A2B3]">{owner.company}</p>
                    ) : null}
                  </td>
                )}
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    {mine ? (
                      <>
                        {listing.status === 'ACTIVE' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => onEdit?.(listing.id)}
                              aria-label={`Edit ${listing.title}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-primary hover:bg-secondary"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onFulfill?.(listing.id)}
                              aria-label={`Mark ${listing.title} fulfilled`}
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
                            aria-label={`Remove ${listing.title}`}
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
                            ? 'Remove from saved'
                            : 'Save listing'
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
