import Card from '@/components/ui/Card';
import Skeleton from '@/components/loader/common/Skeleton';
import SkeletonText from '@/components/loader/primitives/SkeletonText';

/** Matches text-first SurplusDetailView (no image hero). */
const SurplusDetailSkeleton = () => (
  <div className="space-y-5" aria-busy="true" aria-live="polite">
    <Skeleton className="h-4 w-36" />
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_340px] xl:gap-8">
      <div className="min-w-0">
        <Card className="overflow-hidden">
          <div className="space-y-3 p-5">
            <div className="flex flex-wrap gap-2">
              <Skeleton className="h-5 w-20" rounded="full" />
              <Skeleton className="h-5 w-16" rounded="full" />
              <Skeleton className="h-6 w-28" rounded="lg" />
            </div>
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-7 w-4/5 max-w-md" />
            <Skeleton className="h-4 w-32" />
            <SkeletonText
              className="space-y-2 pt-1"
              widths={['w-full', 'w-full', 'w-5/6', 'w-2/3']}
            />
          </div>
        </Card>
      </div>

      <aside className="space-y-5 lg:sticky lg:top-[78px] lg:self-start">
        <Card className="p-5">
          <Skeleton className="mb-3 h-3 w-20" />
          <div className="flex items-center gap-3">
            <Skeleton className="h-12 w-12 shrink-0" rounded="full" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <Skeleton className="mt-4 h-9 w-full" />
        </Card>
        <Card className="space-y-3 p-5">
          <Skeleton className="h-7 w-24" />
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </Card>
      </aside>
    </div>
  </div>
);

export default SurplusDetailSkeleton;
