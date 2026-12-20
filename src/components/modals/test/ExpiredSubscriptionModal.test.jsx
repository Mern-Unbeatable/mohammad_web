import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ExpiredSubscriptionModal from "../subscription/ExpiredSubscriptionModal";

const render = (props = {}) =>
  renderToStaticMarkup(
    <ExpiredSubscriptionModal
      open
      onClose={() => {}}
      onExploreCommunity={() => {}}
      onRenewSubscription={() => {}}
      {...props}
    />,
  );

describe("ExpiredSubscriptionModal", () => {
  it("renders the expired title, free access list, and both actions", () => {
    const html = render();
    expect(html).toContain("Your Subscription Has Expired");
    expect(html).toContain("stay connected with the LabUnity community");
    expect(html).toContain("Community Wall and posts");
    expect(html).toContain("Messaging");
    expect(html).toContain("Marketplace, Recruitment, and Surplus");
    expect(html).toContain("Explore Free Community");
    expect(html).toContain("Renew Subscription");
    expect(html).toContain('role="dialog"');
    expect(html).toContain("aria-modal");
  });

  it("renders nothing when closed", () => {
    expect(render({ open: false })).toBe("");
  });
});
