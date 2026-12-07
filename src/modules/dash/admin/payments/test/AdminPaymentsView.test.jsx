import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import AdminPaymentsView from "../pages/AdminPaymentsView";

describe("AdminPaymentsView loading", () => {
  // Effects do not run in a static render, so this is the state before the first response.
  const html = renderToStaticMarkup(
    <MemoryRouter>
      <AdminPaymentsView />
    </MemoryRouter>,
  );

  it("shows a skeleton for each stat card instead of zero totals", () => {
    expect(html).toContain('aria-busy="true"');
    expect(html).not.toContain("Collected");
    expect(html).not.toContain("Memberships");
    expect(html).not.toContain("Advertisements");
    expect(html).not.toContain("€0.00");
    expect(html.match(/animate-pulse/g)?.length).toBeGreaterThanOrEqual(3 * 3);
  });

  it("does not claim zero payments while the count is loading", () => {
    expect(html).toContain("Loading payments…");
    expect(html).not.toContain("0 payments");
  });

  it("keeps the header and filters in place while loading", () => {
    expect(html).toContain("Payments &amp; Invoices");
    expect(html).toContain("Sync from Stripe");
  });
});
