import { Wallet } from "lucide-react";
import Card from "@/components/ui/Card";
import { panelPageTheme } from "@/components/layout/panelPageTheme";
import SectionHeader from "../common/SectionHeader";

/**
 * Read-only membership plan summary. Prices are the Stripe Prices each plan is
 * configured with, so they are changed in Stripe and the server configuration,
 * not here.
 */
const MembershipPlansTable = ({ loading, error, rows, onRetry }) => {
  if (loading) return <p className={panelPageTheme.cardBody}>Loading plans…</p>;
  if (error) {
    return (
      <p className={panelPageTheme.cardBody}>
        {error}{" "}
        <button type="button" onClick={onRetry} className="font-semibold text-primary hover:underline">
          Retry
        </button>
      </p>
    );
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-left">
        <thead>
          <tr className="border-b border-secondary">
            {["Plan", "Price", "VAT", "Status", "Billed subscribers"].map((heading) => (
              <th key={heading} scope="col" className={`px-2 py-2 ${panelPageTheme.cardEyebrow}`}>
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.code} className="border-b border-secondary/60 last:border-b-0">
              <th scope="row" className={`px-2 py-2.5 font-semibold ${panelPageTheme.cardBody}`}>
                {row.name}
              </th>
              <td className={`px-2 py-2.5 ${panelPageTheme.cardBody}`}>{row.price}</td>
              <td className={`px-2 py-2.5 ${panelPageTheme.cardBody}`}>{row.vat}</td>
              <td className={`px-2 py-2.5 ${panelPageTheme.cardBody}`}>{row.status}</td>
              <td className={`px-2 py-2.5 ${panelPageTheme.cardBody}`}>{row.subscribers}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const SubscriptionSection = ({ plans }) => {
  return (
    <Card className="overflow-hidden">
      <SectionHeader
        icon={Wallet}
        iconClass="bg-secondary text-primary"
        title="Membership plans"
        subtitle="What members can buy today. Prices come from Stripe and are changed there, not here."
      />
      <div className="px-4 py-4 sm:px-5">
        <MembershipPlansTable
          loading={plans.loading}
          error={plans.error}
          rows={plans.rows}
          onRetry={plans.reload}
        />
      </div>
    </Card>
  );
};

export default SubscriptionSection;
