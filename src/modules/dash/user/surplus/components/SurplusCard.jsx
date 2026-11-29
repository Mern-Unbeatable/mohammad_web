import { Link } from 'react-router';
import { CheckCircle2, Heart, Pencil, Trash2 } from 'lucide-react';
import Avatar from '@/components/ui/Avatar';
import Card from '@/components/ui/Card';
import SurplusExpiryBadge from './SurplusExpiryBadge';
import SurplusKindBadge from './SurplusKindBadge';
import { surplusDetailPath } from '../constant/constants';

const SurplusCard = ({
  listing,
  variant = 'browse',
  detailHref,
  saved = false,
  onToggleSave,
  onDelete,
  onEdit,
  onFulfill,
}) => {
  const href = detailHref || surplusDetailPath(listing.id);
  const owner = listing.owner || listing.seller || {};
  const kindKey = listing.kindApi || listing.kind;

  return (
    <Card className="flex h-full flex-col">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F9FAFB]">
        <Link to={href} className="absolute inset-0 z-0 block">
          {listing.image ? (
            <img
              src={listing.image}
              alt={listing.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[12px] font-medium text-[#98A2B3]">
              No photo
            </div>
          )}
        </Link>
        <SurplusKindBadge kind={listing.kind || kindKey} />
        {variant !== 'mine' && (
          <button
            type="button"
            onClick={() => onToggleSave?.(listing.id)}
            aria-label={saved ? 'Remove from saved' : 'Save listing'}
            className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[#E4E7EC] bg-white text-pink-light transition-colors hover:bg-pink-secondary"
          >
            <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <Link
          to={href}
          className="line-clamp-2 text-[14px] font-bold leading-snug text-deep-blue transition-colors hover:text-primary"
        >
          {listing.title}
        </Link>
        <p className="mt-1.5 text-[12px] text-[#64748B]">
          Qty {listing.quantity} · {listing.pricingType}
        </p>
        <p className="mb-2 mt-2 text-[18px] font-bold text-green-primary">
          {listing.priceLabel}
        </p>
        <SurplusExpiryBadge
          expiryLabel={listing.expiryLabel}
          isExpiringSoon={listing.isExpiringSoon}
          daysUntilExpiry={listing.daysUntilExpiry}
        />
        {listing.status && listing.status !== 'ACTIVE' ? (
          <span className="mt-1 inline-flex rounded-full bg-[#F2F4F7] px-2 py-0.5 text-[10px] font-semibold text-[#64748B]">
            {listing.statusLabel}
          </span>
        ) : null}

        <div className="mt-auto flex items-center gap-2.5 border-t border-[#EEF2F6] pt-3">
          <Avatar
            src={owner.avatar}
            alt={owner.name}
            initials={owner.initials}
            size="sm"
          />
          <div className="min-w-0">
            <p className="truncate text-[12px] font-semibold text-deep-blue">
              {owner.name}
            </p>
            {owner.company ? (
              <p className="mt-0.5 truncate text-[11px] text-[#98A2B3]">
                {owner.company}
              </p>
            ) : null}
          </div>
        </div>

        {variant === 'mine' ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {listing.status === 'ACTIVE' ? (
              <>
                <button
                  type="button"
                  onClick={() => onEdit?.(listing.id)}
                  className="inline-flex items-center gap-1 rounded-md border border-primary/30 px-2.5 py-1 text-[11px] font-semibold text-primary hover:bg-secondary"
                >
                  <Pencil className="h-3 w-3" aria-hidden />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onFulfill?.(listing.id)}
                  className="inline-flex items-center gap-1 rounded-md border border-green-primary/30 px-2.5 py-1 text-[11px] font-semibold text-green-primary hover:bg-green-secondary"
                >
                  <CheckCircle2 className="h-3 w-3" aria-hidden />
                  Mark fulfilled
                </button>
              </>
            ) : null}
            {listing.status !== 'REMOVED' ? (
              <button
                type="button"
                onClick={() => onDelete?.(listing.id)}
                className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3 w-3" aria-hidden />
                Remove
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </Card>
  );
};

export default SurplusCard;
