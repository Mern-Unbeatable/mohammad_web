import { PlanBanner } from '@/components/subscription/PlanBanner';

/** Banner above the subscription card, coloured by the member's current tier. */
const PlanCover = ({ subscription }) => (
  <PlanBanner subscription={subscription} testId="plan-cover" />
);

export default PlanCover;
