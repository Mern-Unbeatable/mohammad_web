import { useDispatch, useSelector } from "react-redux";
import { fetchUserProfile, toProfilePageUser } from "@/features/dash/user/profile";
import ProfileCard from "./ProfileCard";
import TrialCard from "./TrialCard";
import QuickLinksCard from "./QuickLinksCard";
import SponsoredAdsCard from "./SponsoredAdsCard";
import ActivePlanCard from "./ActivePlanCard";

const LeftSidebar = () => {
  const dispatch = useDispatch();
  const { user, error } = useSelector((state) => state.userProfile);
  const profileUser = toProfilePageUser(user);

  return (
    <div className="hidden w-[320px] shrink-0 lg:block">
      <div className="sticky top-[70px] space-y-3">
        <ProfileCard
          user={profileUser}
          error={error}
          onRetry={() => dispatch(fetchUserProfile())}
        />
        <ActivePlanCard user={profileUser} />
        <TrialCard user={profileUser} />
        <SponsoredAdsCard />
        <QuickLinksCard />
      </div>
    </div>
  );
};

export default LeftSidebar;
