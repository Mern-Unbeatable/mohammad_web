import Card from '@/components/ui/Card';
import { useEntitlements } from '@/shared/hooks/useEntitlements';
import { formatAccessDate } from '../../utils/cancellation';
import { grandfatheredLimitsNote } from '../../utils/plans';

const barTone = (used, limit) => {
  if (used >= limit) return 'bg-[#DC2626]';
  if (used >= limit * 0.8) return 'bg-[#E67E22]';
  return 'bg-primary';
};

/**
 * This month's allowances on the member's plan. Rendered only while an admin
 * enforces usage limits and the plan caps at least one action.
 */
const UsageCard = ({ className = '' }) => {
  const { entitlements } = useEntitlements();
  const usage = entitlements?.usage;
  if (!usage?.enforced || usage.metrics.length === 0) return null;

  const resets = formatAccessDate(usage.resetsAt);
  const grandfathered = grandfatheredLimitsNote(usage.tier, entitlements?.subscription?.tier);
  return (
    <Card className={`p-6 ${className}`}>
      <h2 className="text-[16px] font-bold text-deep-blue">Usage this month</h2>
      {resets ? <p className="mt-1 text-[12px] text-[#64748B]">Allowances renew on {resets}.</p> : null}
      {grandfathered ? <p className="mt-1 text-[12px] text-[#64748B]">{grandfathered}</p> : null}
      <ul className="mt-4 space-y-4">
        {usage.metrics.map((metric) => (
          <li key={metric.key}>
            <div className="flex items-baseline justify-between gap-3 text-[13px]">
              <span className="text-[#475467]">{metric.label}</span>
              <span className="font-semibold text-deep-blue">
                {metric.used} / {metric.limit}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={metric.label}
              aria-valuemin={0}
              aria-valuemax={metric.limit}
              aria-valuenow={Math.min(metric.used, metric.limit)}
              className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#F2F4F7]"
            >
              <div
                className={`h-full rounded-full ${barTone(metric.used, metric.limit)}`}
                style={{ width: `${metric.limit ? Math.min(100, (metric.used / metric.limit) * 100) : 100}%` }}
              />
            </div>
            {metric.remaining === 0 ? (
              <p className="mt-1 text-[12px] text-[#DC2626]">
                Limit reached. Upgrade your plan above for a higher allowance.
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </Card>
  );
};

export default UsageCard;
