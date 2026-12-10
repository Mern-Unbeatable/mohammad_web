import { describe, expect, it } from "vitest";
import {
  countryOptions,
  isProfileImage,
  profileFormError,
  toInitials,
} from "../utils/profileSetup";
import { PROFILE_IMAGE_ACCEPT } from "../constant/constants";

describe("profile setup helpers", () => {
  it("keeps a saved country that is not in the list, first", () => {
    expect(countryOptions("Narnia", ["Belgium", "France"])).toEqual([
      "Narnia",
      "Belgium",
      "France",
    ]);
    expect(countryOptions("France", ["Belgium", "France"])).toEqual(["Belgium", "France"]);
    expect(countryOptions("", ["Belgium"])).toEqual(["Belgium"]);
  });

  it("accepts only JPG, PNG and WebP images", () => {
    expect(isProfileImage({ type: "image/png" })).toBe(true);
    expect(isProfileImage({ type: "image/gif" })).toBe(false);
    expect(isProfileImage(null)).toBe(false);
  });

  it("offers the file picker the same types the upload accepts", () => {
    expect(PROFILE_IMAGE_ACCEPT).toBe("image/jpeg,image/png,image/webp");
  });

  it("builds avatar initials, falling back to U", () => {
    expect(toInitials("ada", " lovelace ")).toBe("AL");
    expect(toInitials("Ada", "")).toBe("A");
    expect(toInitials("", undefined)).toBe("U");
  });

  it("requires first and last name", () => {
    expect(profileFormError({ firstName: "Ada", lastName: "Lovelace" })).toBeNull();
    expect(profileFormError({ firstName: " ", lastName: "Lovelace" })).toBe(
      "First and last name are required",
    );
    expect(profileFormError({ firstName: "Ada" })).toBe("First and last name are required");
  });
});
