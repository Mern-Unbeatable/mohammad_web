import { ActivePlanBanner } from '@/components/subscription/PlanBanner';

/** Feed left-rail plan banner for members on a live paid plan. */
const ActivePlanCard = ({ user }) => {
  if (!user) return null;
  return <ActivePlanBanner profile={user} size="compact" />;
};

export default ActivePlanCard;
