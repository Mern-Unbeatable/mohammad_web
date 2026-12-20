import { Link } from 'react-router';
import { Check } from 'lucide-react';
import { useT } from '@/i18n';
import { PROFILE_PATH } from '../../constant/constants';
import { featureDisplayLabel } from '../../utils/subscriptionCopy';
import PlanDetailsList from './PlanDetailsList';

/**
 * Right half of the plan card. With `details` (several tiers and a published
 * feature matrix) it shows the selected tier's features, allowances and offers;
 * otherwise the single shared feature list. Also the membership-ended note and help link.
 */
const PlanFeaturesPanel = ({
  features,
  details = null,
  tierLabel = null,
  membershipEnded,
  showHelp = true,
  everythingIncludedLabel,
}) => {
  const t = useT();
  const included = everythingIncludedLabel ?? t('pricing.panel.everythingIncluded');
  return (
  <div className="min-w-0 bg-secondary p-6 sm:p-8">
    <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
      {details && tierLabel ? t('dash.subscriptionPage.planDetails', { tier: tierLabel }) : included}
    </h2>
    {details ? (
      <div className="mt-4">
        <PlanDetailsList panel={details} />
      </div>
    ) : (
      <ul className="mt-4 space-y-3">
        {features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-primary" strokeWidth={2.5} />
            <span className="text-[13px] leading-snug text-[#475467]">{featureDisplayLabel(t, null, feature)}</span>
          </li>
        ))}
      </ul>
    )}

    {membershipEnded ? (
      <p className="mt-6 text-[13px] text-[#64748B]">
        {t('dash.subscriptionPage.membershipEnded')}
      </p>
    ) : null}

    {showHelp ? (
      <p className="mt-6 text-[12px] text-[#98A2B3]">
        {t('dash.subscriptionPage.needHelp')}{' '}
        <Link to={PROFILE_PATH} className="text-primary hover:underline">
          {t('dash.subscriptionPage.viewDetails')}
        </Link>
      </p>
    ) : null}
  </div>
  );
};

export default PlanFeaturesPanel;
