import { describe, expect, it } from "vitest";
import {
  PLAN_STATE,
  groupPlanRowsByTier,
  summarizePlans,
  toMembershipPlanRows,
} from "../utils/membershipPlans";

const plan = (overrides) => ({
  code: "MEMBER_MONTHLY",
  family: "MEMBER",
  tier: "BASIC",
  interval: "MONTHLY",
  price: 19.99,
  vat: "EXCLUSIVE",
  priceEnvKey: "STRIPE_PRICE_MEMBER_BASIC_MONTHLY",
  stripePriceConfigured: true,
  enabled: true,
  purchasable: true,
  billedSubscribers: 3,
  ...overrides,
});

describe("toMembershipPlanRows", () => {
  it("lists member plans by tier and interval with what is actually on sale", () => {
    const rows = toMembershipPlanRows([
      plan({ code: "MEMBER_PREMIUM_MONTHLY", tier: "PREMIUM", price: 39.99, priceEnvKey: "STRIPE_PRICE_MEMBER_PREMIUM_MONTHLY", stripePriceConfigured: false, purchasable: false, billedSubscribers: 0 }),
      plan({ code: "MEMBER_YEARLY", interval: "YEARLY", price: 239.88, vat: "UNCONFIRMED", enabled: false, purchasable: false }),
      plan({}),
      plan({ code: "SUPPLIER_X", family: "SUPPLIER" }),
    ]);

    expect(rows.map((row) => row.code)).toEqual(["MEMBER_MONTHLY", "MEMBER_YEARLY", "MEMBER_PREMIUM_MONTHLY"]);
    expect(rows[0]).toMatchObject({ name: "Basic · Monthly", price: "€19.99 / month", vat: "excl. VAT", status: "On sale", subscribers: 3 });
    expect(rows[1]).toMatchObject({ price: "€239.88 / year", vat: "VAT basis not confirmed", status: "Withdrawn by admin" });
    expect(rows[2]).toMatchObject({ name: "Premium · Monthly", status: "Not on sale · set STRIPE_PRICE_MEMBER_PREMIUM_MONTHLY" });
  });

  it("tolerates a missing payload", () => {
    expect(toMembershipPlanRows(null)).toEqual([]);
    expect(groupPlanRowsByTier(null)).toEqual([]);
    expect(summarizePlans(null)).toEqual({ total: 0, onSale: 0, needsSetup: 0, subscribers: 0 });
  });

  const catalogue = () =>
    toMembershipPlanRows([
      plan({}),
      plan({ code: "MEMBER_YEARLY", interval: "YEARLY", price: 239.88, billedSubscribers: 2 }),
      plan({ code: "MEMBER_PREMIUM_MONTHLY", tier: "PREMIUM", price: 39.99, stripePriceConfigured: false, purchasable: false, billedSubscribers: 0 }),
    ]);

  it("splits each row into amount, unit and state", () => {
    const [monthly, , premium] = catalogue();
    expect(monthly).toMatchObject({ tier: "BASIC", interval: "MONTHLY", amount: "€19.99", unit: "month", state: PLAN_STATE.ON_SALE });
    expect(premium).toMatchObject({ amount: "€39.99", state: PLAN_STATE.NOT_CONFIGURED, envKey: "STRIPE_PRICE_MEMBER_BASIC_MONTHLY" });
    expect(toMembershipPlanRows([plan({ price: undefined })])[0].amount).toBe("—");
    expect(toMembershipPlanRows([plan({ enabled: false })])[0].state).toBe(PLAN_STATE.WITHDRAWN);
  });

  it("groups plans per tier with both intervals and their subscribers", () => {
    const groups = groupPlanRowsByTier(catalogue());
    expect(groups.map((group) => group.tier)).toEqual(["BASIC", "PREMIUM"]);
    expect(groups[0].monthly.code).toBe("MEMBER_MONTHLY");
    expect(groups[0].yearly.code).toBe("MEMBER_YEARLY");
    expect(groups[0].subscribers).toBe(5);
    expect(groups[1].yearly).toBeNull();
  });

  it("summarises what is on sale and what still needs a Stripe price", () => {
    expect(summarizePlans(catalogue())).toEqual({ total: 3, onSale: 2, needsSetup: 1, subscribers: 5 });
  });
});
