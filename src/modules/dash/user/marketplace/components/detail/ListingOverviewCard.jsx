import { BadgeCheck, CalendarDays, Clock, MapPin, Tag, UserRound } from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { knownLabel, useLocale, useT } from '@/i18n';
import { formatDate } from '@/shared/utils/dates/date';
import SpecTile from './SpecTile';

/** Badges, title, description and spec tiles. */
const ListingOverviewCard = ({ listing }) => {
  const t = useT();
  const { dateLocale } = useLocale();
  const condition = knownLabel(t, 'dash.marketplace.conditions', listing.condition);
  const category = knownLabel(t, 'dash.marketplace.categories', listing.category);
  const listedAt = listing.raw?.listedAt || listing.raw?.createdAt
    ? formatDate(listing.raw.listedAt || listing.raw.createdAt, {
        format: 'monthYear',
        locale: dateLocale,
      })
    : listing.listedAt;

  return (
    <Card>
      <div className="space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="information">{condition}</Badge>
          <Badge variant="post">{t('dash.marketplace.yearBadge', { year: listing.year })}</Badge>
          <Badge variant="post">{category}</Badge>
        </div>

        <div>
          <h1 className="text-[24px] font-bold leading-tight text-deep-blue sm:text-[26px]">
            {listing.title}
          </h1>
          <p className="mt-3 whitespace-pre-line text-[14px] leading-[1.7] text-[#475467] [overflow-wrap:anywhere]">
            {listing.description}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SpecTile icon={Tag} label={t('dash.marketplace.category')} value={category} />
          <SpecTile icon={BadgeCheck} label={t('dash.marketplace.condition')} value={condition} />
          <SpecTile icon={CalendarDays} label={t('dash.common.year')} value={listing.year} />
          <SpecTile icon={MapPin} label={t('dash.common.location')} value={listing.location} />
          <SpecTile icon={UserRound} label={t('dash.marketplace.seller')} value={listing.seller.name} />
          <SpecTile icon={Clock} label={t('dash.marketplace.listed')} value={listedAt} />
        </div>
      </div>
    </Card>
  );
};

export default ListingOverviewCard;
