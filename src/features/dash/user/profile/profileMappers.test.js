import { describe, expect, it } from "vitest";
import {
  emptyProfileForm,
  formToUpdatePayload,
  mapUserToForm,
  toProfilePageUser,
} from "./profileMappers";

const apiUser = (profile) => ({ id: "u1", email: "moe@example.com", profile });

describe("user profile location mapping", () => {
  it("loads the saved city and country into the edit form", () => {
    const form = mapUserToForm(
      apiUser({ city: "Munich", country: "Germany", location: "Munich, Germany" }),
    );
    expect(form).toMatchObject({ city: "Munich", country: "Germany" });
  });

  it("does not invent a country when none is saved", () => {
    expect(emptyProfileForm.country).toBe("");
    expect(mapUserToForm(apiUser({})).country).toBe("");
    expect(mapUserToForm(apiUser({})).city).toBe("");
  });

  it("sends the city with the country and never a raw location", () => {
    const payload = formToUpdatePayload({ ...emptyProfileForm, city: " Antwerp ", country: "Belgium" });
    expect(payload).toMatchObject({ city: "Antwerp", country: "Belgium" });
    expect(payload).not.toHaveProperty("location");
  });

  it("shows the server-composed location on the profile page", () => {
    const user = toProfilePageUser(
      apiUser({ city: "Antwerp", country: "Belgium", location: "Antwerp, Belgium" }),
    );
    expect(user).toMatchObject({ city: "Antwerp", country: "Belgium", location: "Antwerp, Belgium" });
  });
});

describe("profile membership mapping", () => {
  const withSubscription = (subscription) => toProfilePageUser({ ...apiUser({}), subscription });

  it("maps an expired paid membership", () => {
    const user = withSubscription({
      status: "EXPIRED",
      isActive: false,
      plan: "MONTHLY",
      planCode: "MEMBER_MONTHLY",
      accessEndsAt: "2026-11-30T00:00:00.000Z",
    });
    expect(user).toMatchObject({ membershipStatus: "expired", isActive: false, trialEnded: false });
    expect(user.subscription).toMatchObject({
      status: "Expired",
      statusKey: "EXPIRED",
      planName: "Basic (Monthly)",
      accessEndsAt: "30 November 2026",
      trialEnded: false,
    });
  });

  it("maps an ended free trial", () => {
    const user = withSubscription({ status: "EXPIRED", isActive: false, plan: "FREE", planCode: null });
    expect(user).toMatchObject({ membershipStatus: "expired", trialEnded: true });
    expect(user.subscription).toMatchObject({ planName: "Free for 1 Year", trialEnded: true });
  });

  it("maps a past-due membership instead of treating it as free", () => {
    const user = withSubscription({ status: "PAST_DUE", isActive: false, plan: "YEARLY", planCode: "MEMBER_YEARLY" });
    expect(user.membershipStatus).toBe("past_due");
    expect(user.subscription.status).toBe("Past due");
    expect(user.subscription.planName).toBe("Basic (Yearly)");
  });

  it("names Standard and Premium from the plan code", () => {
    expect(
      withSubscription({
        status: "ACTIVE",
        isActive: true,
        plan: "MONTHLY",
        planCode: "MEMBER_STANDARD_MONTHLY",
      }).subscription.planName,
    ).toBe("Standard (Monthly)");
    expect(
      withSubscription({
        status: "ACTIVE",
        isActive: true,
        plan: "YEARLY",
        planCode: "MEMBER_PREMIUM_YEARLY",
      }).subscription.planName,
    ).toBe("Premium (Yearly)");
  });

  it("keeps accounts without a subscription as free", () => {
    expect(toProfilePageUser(apiUser({})).membershipStatus).toBe("free");
  });
});
