import { describe, expect, it } from "vitest";
import {
  avatarFileError,
  nameChanged,
  passwordChecks,
  passwordError,
  resolveProfileTab,
  toPasswordPayload,
} from "../utils/profileForm";
import { MESSAGES } from "../constant/constants";

describe("avatarFileError", () => {
  it("accepts JPG, PNG and WebP only", () => {
    expect(avatarFileError({ type: "image/webp" })).toBeNull();
    expect(avatarFileError({ type: "image/gif" })).toBe(MESSAGES.BAD_IMAGE);
  });
});

describe("passwordError", () => {
  it("requires every field, a strong new password, a matching confirmation and a change", () => {
    expect(passwordError({ current: "a", next: "", confirm: "b" })).toBe(MESSAGES.PASSWORDS_MISSING);
    expect(passwordError({ current: "a", next: "weak", confirm: "weak" })).toBe(MESSAGES.PASSWORD_WEAK);
    expect(passwordError({ current: "a", next: "Strong#1pw", confirm: "Strong#1px" })).toBe(
      MESSAGES.PASSWORDS_MISMATCH,
    );
    expect(passwordError({ current: "Strong#1pw", next: "Strong#1pw", confirm: "Strong#1pw" })).toBe(
      MESSAGES.PASSWORD_SAME,
    );
    expect(passwordError({ current: "a", next: "Strong#1pw", confirm: "Strong#1pw" })).toBeNull();
  });
});

describe("passwordChecks", () => {
  it("reports which requirements a password meets", () => {
    expect(passwordChecks("").every((check) => !check.met)).toBe(true);
    expect(passwordChecks("Abcdefg1").map((check) => check.met)).toEqual([true, true, true, false]);
    expect(passwordChecks("Strong#1pw").every((check) => check.met)).toBe(true);
  });
});

describe("toPasswordPayload", () => {
  it("maps form keys to the API names", () => {
    expect(toPasswordPayload({ current: "a", next: "b", confirm: "b" })).toEqual({
      currentPassword: "a",
      newPassword: "b",
      confirmPassword: "b",
    });
  });
});

describe("nameChanged", () => {
  it("ignores surrounding spaces", () => {
    expect(nameChanged("Ana Lee", "Ana Lee")).toBe(false);
    expect(nameChanged(" Ana Lee ", "Ana Lee")).toBe(false);
    expect(nameChanged("Ana", "Ana Lee")).toBe(true);
    expect(nameChanged("", "")).toBe(false);
  });
});

describe("resolveProfileTab", () => {
  it("falls back to the account tab", () => {
    expect(resolveProfileTab("security")).toBe("security");
    expect(resolveProfileTab("nope")).toBe("account");
    expect(resolveProfileTab(null)).toBe("account");
  });
});
