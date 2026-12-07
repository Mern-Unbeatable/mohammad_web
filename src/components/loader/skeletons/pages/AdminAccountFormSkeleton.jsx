import Card from '@/components/ui/Card';
import Skeleton from '@/components/loader/common/Skeleton';

/** Matches AdminAccountForm: header, cover + avatar summary, tab bar, account card. */
const AdminAccountFormSkeleton = () => (
  <div className="space-y-4" aria-busy="true" aria-live="polite">
    <div>
      <Skeleton className="h-7 w-36" />
      <Skeleton className="mt-2 h-3.5 w-64" />
    </div>
    <Card className="overflow-hidden">
      <Skeleton className="h-24 w-full sm:h-28" rounded="none" tone="muted" />
      <div className="flex flex-col gap-4 px-4 pb-5 sm:flex-row sm:items-end sm:px-6">
        <Skeleton className="-mt-14 h-[104px] w-[104px] shrink-0 border-4 border-white sm:-mt-16" rounded="full" />
        <div className="space-y-1.5 sm:pb-1">
          <Skeleton className="h-6 w-44" />
          <Skeleton className="h-3.5 w-52" />
        </div>
      </div>
    </Card>
    <Skeleton className="h-11 w-52" rounded="lg" />
    <Card className="overflow-hidden">
      <div className="border-b border-[#E4E7EC] px-4 py-4 sm:px-6">
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="grid grid-cols-1 gap-5 px-4 py-5 sm:grid-cols-2 sm:px-6">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
      <div className="flex items-center justify-between border-t border-[#E4E7EC] bg-[#F9FAFB] px-4 py-3 sm:px-6">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-9 w-32" />
      </div>
    </Card>
  </div>
);

export default AdminAccountFormSkeleton;
