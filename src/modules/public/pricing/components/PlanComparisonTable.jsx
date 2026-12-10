import { Check, Minus } from 'lucide-react';
import Card from '@/components/ui/Card';

const Included = ({ included }) =>
  included ? (
    <Check aria-label="Included" className="mx-auto h-4 w-4 text-green-primary" strokeWidth={2.5} />
  ) : (
    <Minus aria-label="Not included" className="mx-auto h-4 w-4 text-[#98A2B3]" />
  );

/** Feature cell: included, not included, or paid add-on. */
const FeatureCell = ({ value }) => {
  if (value === 'addon') {
    return <span className="text-[13px] font-semibold text-[#667085]">Paid add-on</span>;
  }
  return <Included included={value === true} />;
};

/** Limit cell: not included, unlimited, or N / month|year. */
const Limit = ({ value, period = 'month' }) =>
  value === false ? (
    <Included included={false} />
  ) : (
    <span className="text-[13px] font-semibold text-[#475467]">
      {value === null ? 'Unlimited' : `${value} / ${period}`}
    </span>
  );

/** Feature-by-tier comparison generated from the plan feature matrix. */
const PlanComparisonTable = ({ tiers, rows }) => {
  if (!rows.length) return null;
  return (
    <Card className="mt-8 overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-left">
        <caption className="sr-only">Plan comparison</caption>
        <thead>
          <tr className="border-b border-[#E4E7EC]">
            <th scope="col" className="px-5 py-4 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
              Compare plans
            </th>
            {tiers.map((tier) => (
              <th key={tier.tier} scope="col" className="px-5 py-4 text-center text-[14px] font-bold text-deep-blue">
                {tier.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={`${row.kind}-${row.key}`} className="border-b border-[#F2F4F7] last:border-b-0">
              <th scope="row" className="px-5 py-3 text-[13px] font-normal text-[#475467]">
                {row.label}
              </th>
              {tiers.map((tier) => (
                <td key={tier.tier} className="px-5 py-3 text-center">
                  {row.kind === 'limit' ? (
                    <Limit value={row.cells[tier.tier]} period={row.period} />
                  ) : (
                    <FeatureCell value={row.cells[tier.tier]} />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
};

export default PlanComparisonTable;
