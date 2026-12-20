import Skeleton from '@/components/loader/common/Skeleton';
import Card from '@/components/ui/Card';
import { useT } from '@/i18n';
import { LISTINGS_GRID_CLASS, LISTINGS_PAGE_SIZE } from '../constant/constants';

/** Matches SurplusCard: kind/heart → meta → expiry → View details → owner. */
const SurplusCardSkeleton = ({ count = LISTINGS_PAGE_SIZE }) => {
  const t = useT();
  return (
  <div className={LISTINGS_GRID_CLASS} aria-busy="true" aria-label={t('dash.surplus.loading')}>
    {Array.from({ length: count }, (_, i) => (
      <Card key={i} className="flex h-full flex-col">
        <div className="flex flex-1 flex-col p-4">
          <div className="mb-3 flex items-center justify-between">
            <Skeleton className="h-5 w-20" rounded="full" />
            <Skeleton className="h-8 w-8" rounded="full" />
          </div>
          <Skeleton className="mb-1 h-3 w-16" />
          <Skeleton className="h-4 w-3/4 max-w-full" />
          <Skeleton className="mt-1.5 h-3 w-full" />
          <Skeleton className="mt-2 h-3 w-16" />
          <Skeleton className="mt-2 h-5 w-14" />
          <Skeleton className="mt-3 h-8 w-full" rounded="lg" />
          <Skeleton className="mt-4 h-9 w-full" rounded="md" />
          <div className="mt-auto flex items-center gap-2.5 border-t border-[#EEF2F6] pt-3">
            <Skeleton className="h-8 w-8 shrink-0" rounded="full" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-2.5 w-16" />
            </div>
          </div>
        </div>
      </Card>
    ))}
  </div>
  );
};

export default SurplusCardSkeleton;
