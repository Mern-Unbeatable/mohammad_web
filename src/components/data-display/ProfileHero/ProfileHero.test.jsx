import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import ProfileHero from "./ProfileHero";

const user = {
  name: "Élises Moreaus",
  initials: "EM",
  title: "Quality Control Manager",
  company: "Novagen Labs",
  location: "Lyon, France",
  country: "France",
  connections: 10,
  membershipStatus: "premium",
  coverPhoto: "https://example.com/cover.png",
};

const render = (props) =>
  renderToStaticMarkup(
    <MemoryRouter>
      <ProfileHero user={user} {...props} />
    </MemoryRouter>,
  );

describe("ProfileHero", () => {
  it("shows each detail with its own icon", () => {
    const html = render();

    for (const icon of ["briefcase", "building2", "map-pin", "users", "crown", "pencil"]) {
      expect(html).toContain(`lucide-${icon}`);
    }
    expect(html).toContain("Quality Control Manager");
    expect(html).toContain("Novagen Labs");
    expect(html).toContain("Lyon, France");
    expect(html).toMatch(/>10<\/span> connections/);
    expect(html).toContain("Premium Member");
  });

  it("skips missing details instead of leaving empty separators", () => {
    const html = render({
      user: { name: "New Member", connections: 1, location: "", country: "", coverPhoto: "" },
    });

    expect(html).not.toContain("lucide-briefcase");
    expect(html).not.toContain("lucide-building2");
    expect(html).not.toContain("lucide-map-pin");
    expect(html).not.toContain(" · ");
    expect(html).toMatch(/>1<\/span> connection</);
    expect(html).not.toContain("<img src=\"\"");
  });

  it("falls back to the country and the trial badge", () => {
    const html = render({ user: { ...user, location: "", membershipStatus: "trial" } });

    expect(html).toContain(">France<");
    expect(html).toContain("lucide-sparkles");
    expect(html).toContain("Free for 1 Year member");
  });

  it.each([
    [{ membershipStatus: "expired", isActive: false }, "Membership expired"],
    [{ membershipStatus: "expired", isActive: false, trialEnded: true }, "Free year ended"],
    [{ membershipStatus: "past_due", isActive: false }, "Payment overdue"],
    [{ membershipStatus: "cancelled", isActive: true }, "Premium Member"],
    [{ membershipStatus: "cancelled", isActive: false }, "Membership ended"],
  ])("labels the membership badge for %o", (state, label) => {
    const html = render({ user: { ...user, ...state } });
    expect(html).toContain(label);
    expect(html).not.toContain("Free for 1 Year member");
  });

  it.each([
    ["MEMBER_MONTHLY", "Basic Member", "lucide-zap", "#0876c4"],
    ["MEMBER_STANDARD_YEARLY", "Standard Member", "lucide-sparkles", "#c2185b"],
    ["MEMBER_PREMIUM_MONTHLY", "Premium Member", "lucide-crown", "#ee7f12"],
  ])("shows the %s plan as %s, in the tier's colour, on a cover without a photo", (planCode, label, icon, colour) => {
    const html = render({
      user: { ...user, coverPhoto: "", subscription: { planCode } },
    });
    expect(html).toContain(label);
    expect(html).toContain(icon);
    expect(html).toContain(colour);
    expect(html).not.toContain("Free for 1 Year member");
  });

  it("keeps the member's own cover colour when the plan is not live", () => {
    const html = render({
      user: {
        ...user,
        coverPhoto: "",
        membershipStatus: "expired",
        isActive: false,
        subscription: { planCode: "MEMBER_PREMIUM_MONTHLY" },
      },
    });
    expect(html).not.toContain("#ee7f12");
    expect(html).toContain("Membership expired");
  });

  it("shows no membership badge for an account without a subscription", () => {
    const html = render({ user: { ...user, membershipStatus: "free" } });
    expect(html).not.toContain("Free for 1 Year member");
    expect(html).not.toContain("Premium Member");
  });

  it("opens a dialog from Message instead of linking when a handler is given", () => {
    const html = render({
      showMessage: true,
      messageHref: "/chat",
      onMessage: () => {},
      showEdit: false,
    });

    expect(html).toMatch(/<button type="button" aria-haspopup="dialog"[^>]*>.*Message<\/button>/);
    expect(html).not.toContain('href="/chat"');
  });

  it("shows Message with an icon when enabled", () => {
    const html = render({ showMessage: true, messageHref: "/chat", showEdit: false });

    expect(html).toContain("lucide-message-circle");
    expect(html).not.toContain("Edit profile");
  });
});
