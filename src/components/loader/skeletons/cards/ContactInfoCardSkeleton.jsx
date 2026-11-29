import Card from '@/components/ui/Card';
import Skeleton from '@/components/loader/common/Skeleton';
import SkeletonText from '@/components/loader/primitives/SkeletonText';

/** One tile matching ProfileHero `InfoTile` (icon left, label + value). */
const InfoTileSkeleton = () => (
  <div className="flex items-center gap-3 rounded-lg border border-[#E4E7EC] bg-white p-4">
    <Skeleton className="h-9 w-9 shrink-0" rounded="lg" />
    <div className="min-w-0 flex-1">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="mt-2 h-3.5 w-32 max-w-full" />
    </div>
  </div>
);

/**
 * Matches Contact information card.
 * `narrow`: sidebar layout on contact profile (`lg:grid-cols-1`).
 */
const ContactInfoCardSkeleton = ({
  showProfessional = false,
  narrow = false,
}) => (
  <Card className="h-full overflow-hidden">
    <div className="border-b border-[#E4E7EC] px-5 py-4 sm:px-6">
      <Skeleton className="h-4 w-40" />
    </div>
    <div
      className={`grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:gap-3 sm:p-5 ${
        narrow ? 'lg:grid-cols-1' : ''
      }`}
    >
      {Array.from({ length: 4 }, (_, i) => (
        <InfoTileSkeleton key={i} />
      ))}
    </div>
    {showProfessional ? (
      <div className="border-t border-[#E4E7EC] px-5 py-5 sm:px-6">
        <Skeleton className="mb-3 h-4 w-44" />
        <SkeletonText
          className="space-y-2"
          widths={['w-full', 'w-full', 'w-4/5']}
        />
      </div>
    ) : null}
  </Card>
);

export default ContactInfoCardSkeleton;
