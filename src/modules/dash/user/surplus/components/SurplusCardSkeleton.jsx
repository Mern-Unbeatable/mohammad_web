import Skeleton from '@/components/loader/common/Skeleton';
import Card from '@/components/ui/Card';
import { LISTINGS_GRID_CLASS, LISTINGS_PAGE_SIZE } from '../constant/constants';

/** Text-only surplus card placeholder (no image block). */
const SurplusCardSkeleton = ({ count = LISTINGS_PAGE_SIZE }) => (
  <div className={LISTINGS_GRID_CLASS} aria-busy="true" aria-label="Loading surplus listings">
    {Array.from({ length: count }, (_, i) => (
      <Card key={i} className="flex flex-col p-4">
        <div className="mb-3 flex items-center justify-between">
          <Skeleton className="h-5 w-20" rounded="full" />
          <Skeleton className="h-8 w-8" rounded="full" />
        </div>
        <Skeleton className="mb-2 h-3 w-16" />
        <Skeleton className="h-4 w-3/4 max-w-full" />
        <Skeleton className="mt-2 h-3 w-full" />
        <Skeleton className="mt-3 h-3 w-16" />
        <Skeleton className="mt-3 h-5 w-14" />
        <Skeleton className="mt-3 h-8 w-full" rounded="lg" />
        <div className="mt-4 flex items-center gap-2.5 border-t border-[#EEF2F6] pt-3">
          <Skeleton className="h-8 w-8" rounded="full" />
          <div className="min-w-0 flex-1 space-y-1.5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-2.5 w-16" />
          </div>
        </div>
        <Skeleton className="mt-4 h-9 w-full" rounded="md" />
      </Card>
    ))}
  </div>
);

export default SurplusCardSkeleton;
