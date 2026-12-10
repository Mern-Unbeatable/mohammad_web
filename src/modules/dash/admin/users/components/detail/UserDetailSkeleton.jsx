import {
  ContactInfoCardSkeleton,
  FeedPostCardSkeleton,
  ProfileHeroSkeleton,
  Skeleton,
  SubscriptionDetailsCardSkeleton,
} from "@/components/loader";
import UserDetailLayout from "./UserDetailLayout";

/** Loading placeholder that mirrors the admin user page (hero, account, tabs + feed, reference cards). */
const UserDetailSkeleton = () => (
  <div className="space-y-4" aria-busy="true" aria-live="polite">
    <ProfileHeroSkeleton />
    <UserDetailLayout
      account={<Skeleton rounded="xl" className="h-64 w-full" />}
      activity={
        <div className="space-y-4">
          <Skeleton rounded="xl" className="h-12 w-full" />
          <FeedPostCardSkeleton />
          <FeedPostCardSkeleton />
        </div>
      }
      aside={
        <>
          <SubscriptionDetailsCardSkeleton />
          <ContactInfoCardSkeleton showProfessional />
        </>
      }
    />
  </div>
);

export default UserDetailSkeleton;
