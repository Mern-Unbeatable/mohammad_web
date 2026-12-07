import Card from '@/components/ui/Card';
import Skeleton from '@/components/loader/common/Skeleton';

/** Matches AdminSettings: tab bar, then a card with a header, rows and a save bar. */
const AdminSettingsSkeleton = () => (
  <div className="space-y-4" aria-busy="true" aria-live="polite">
    <Skeleton className="h-11 w-full max-w-[520px]" rounded="lg" />
    <Card className="overflow-hidden">
      <div className="flex items-start gap-3 border-b border-[#E4E7EC] px-4 py-3.5 sm:px-5">
        <Skeleton className="h-10 w-10 shrink-0" rounded="xl" />
        <div className="min-w-0 flex-1 space-y-1.5">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-56" />
        </div>
      </div>
      <div className="divide-y divide-[#F2F4F7]">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="flex items-center justify-between gap-4 px-4 py-4 sm:px-5">
            <div className="flex items-center gap-3">
              <Skeleton className="h-9 w-9 shrink-0" rounded="lg" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-36" />
              </div>
            </div>
            <Skeleton className="h-10 w-40" />
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-[#E4E7EC] bg-[#F9FAFB] px-4 py-3 sm:px-5">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-9 w-28" />
      </div>
    </Card>
  </div>
);

export default AdminSettingsSkeleton;
