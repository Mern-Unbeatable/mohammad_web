import { Link } from 'react-router';
import { Heart, MapPin } from 'lucide-react';
import Avatar from '@/components/ui/Avatar';
import Card from '@/components/ui/Card';
import { knownLabel, useT } from '@/i18n';
import { formatPrice } from '@/modules/dash/user/data/marketplace';

const ListingCard = ({
  listing,
  variant = 'browse',
  detailHref,
  saved = false,
  onToggleSave,
  onDelete,
  onEdit,
}) => {
  const t = useT();
  const href = detailHref || `/marketplace/${listing.id}`;
  const seller = listing.seller || {};
  const sellerMeta = [seller.company, listing.location]
    .filter((part) => part && part !== '—')
    .join(' · ');

  return (
    <Card className="flex h-full flex-col">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F9FAFB]">
        <Link to={href} className="block h-full w-full">
          {listing.image ? (
            <img
              src={listing.image}
              alt={listing.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[12px] font-medium text-[#98A2B3]">
              {t('dash.common.noPhoto')}
            </div>
          )}
        </Link>
        {variant !== 'mine' && (
          <button
            type="button"
            onClick={() => onToggleSave?.(listing.id)}
            aria-label={saved ? t('dash.common.removeSaved') : t('dash.common.saveListing')}
            className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-[#E4E7EC] bg-white text-pink-light transition-colors hover:bg-pink-secondary"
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
          {knownLabel(t, 'dash.marketplace.conditions', listing.condition)} · {listing.year}
        </p>
        <p className="mb-3 mt-2 text-[18px] font-bold text-green-primary">
          {formatPrice(listing.price)}
        </p>

        <div className="mt-auto flex items-center gap-2.5 border-t border-[#EEF2F6] pt-3">
          <Avatar
            src={seller.avatar}
            alt={seller.name}
            initials={seller.initials}
            size="sm"
          />
          <div className="min-w-0">
            <p className="truncate text-[12px] font-semibold text-deep-blue">{seller.name}</p>
            {sellerMeta ? (
              <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#98A2B3]">
                <MapPin className="h-3 w-3 shrink-0 text-pink-light" aria-hidden="true" />
                <span className="truncate">{sellerMeta}</span>
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-4">
          {variant === 'admin' ? (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onDelete?.(listing.id)}
                className="rounded-md bg-pink-light px-3 py-2 text-[12px] font-semibold text-white hover:opacity-90"
              >
                {t('dash.common.delete')}
              </button>
              <Link
                to={href}
                className="inline-flex items-center justify-center rounded-md bg-primary px-3 py-2 text-[12px] font-semibold text-white hover:bg-[#066BB0]"
              >
                {t('dash.common.viewDetailsCap')}
              </Link>
            </div>
          ) : variant === 'mine' ? (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onEdit?.(listing.id)}
                className="rounded-md bg-primary px-3 py-2 text-[12px] font-semibold text-white hover:bg-[#066BB0]"
              >
                {t('dash.common.edit')}
              </button>
              <button
                type="button"
                onClick={() => onDelete?.(listing.id)}
                className="rounded-md bg-[#CC1016] px-3 py-2 text-[12px] font-semibold text-white hover:bg-[#B30E13]"
              >
                {t('dash.common.delete')}
              </button>
            </div>
          ) : (
            <Link
              to={href}
              className="inline-flex w-full items-center justify-center rounded-md bg-primary px-3 py-2 text-[12px] font-semibold text-white hover:bg-[#066BB0]"
            >
              {t('dash.common.viewDetails')}
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
};

export default ListingCard;
