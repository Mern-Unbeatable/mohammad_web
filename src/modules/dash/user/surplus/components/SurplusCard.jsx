import { Link } from 'react-router';
import { Eye, Heart } from 'lucide-react';
import Avatar from '@/components/ui/Avatar';
import Card from '@/components/ui/Card';
import SurplusExpiryBadge from './SurplusExpiryBadge';
import SurplusKindBadge from './SurplusKindBadge';
import { knownLabel, useT } from '@/i18n';
import { surplusDetailPath } from '../constant/constants';

/**
 * Browse surplus card — text-only (no product image).
 */
const SurplusCard = ({
  listing,
  detailHref,
  saved = false,
  onToggleSave,
}) => {
  const t = useT();
  const href = detailHref || surplusDetailPath(listing.id);
  const owner = listing.owner || listing.seller || {};
  const isSaved = saved || listing.isSaved;

  return (
    <Card className="flex h-full flex-col">
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-3 flex items-start justify-between gap-2">
          <SurplusKindBadge kind={listing.kind} />
          <button
            type="button"
            onClick={() => onToggleSave?.(listing.id)}
            aria-label={isSaved ? t('dash.common.removeSaved') : t('dash.common.saveListing')}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E4E7EC] bg-white text-pink-light transition-colors hover:bg-pink-secondary"
          >
            <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        <p className="mb-1 font-mono text-[11px] leading-4 text-[#98A2B3]">
          {listing.supplierReference || '—'}
        </p>

        <Link
          to={href}
          className="line-clamp-2 text-[14px] font-bold leading-snug text-deep-blue transition-colors hover:text-primary"
        >
          {listing.title}
        </Link>

        <p className="mt-1.5 truncate text-[12px] leading-4 text-[#64748B]">
          {listing.description || '—'}
        </p>

        <p className="mt-2 text-[12px] text-[#64748B]">
          {t('dash.surplus.qty')}{' '}
          <span className="font-semibold text-deep-blue">{listing.quantity}</span>
        </p>

        <p className="mt-2 text-[18px] font-bold text-green-primary">
          {listing.priceLabel === 'Free' ? t('dash.surplus.free') : listing.priceLabel}
        </p>

        {listing.expiryLabel ? (
          <div className="mt-3">
            <SurplusExpiryBadge
              expiryLabel={listing.expiryLabel}
              isExpiringSoon={listing.isExpiringSoon}
              daysUntilExpiry={listing.daysUntilExpiry}
              className="w-full"
            />
          </div>
        ) : null}

        <Link
          to={href}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-3 py-2 text-[12px] font-semibold text-white hover:bg-[#066BB0]"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden />
          {t('dash.common.viewDetails')}
        </Link>

        <div className="mt-auto flex items-center gap-2.5 border-t border-[#EEF2F6] pt-3 mt-4">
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
            {owner.company && owner.company !== '—' ? (
              <p className="truncate text-[11px] text-[#98A2B3]">{owner.company}</p>
            ) : null}
          </div>
        </div>
      </div>
    </Card>
  );
};

export default SurplusCard;
