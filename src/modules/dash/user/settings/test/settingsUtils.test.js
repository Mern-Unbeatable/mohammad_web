import { describe, expect, it } from "vitest";
import { passwordChecks, passwordError, toPasswordPayload } from "../utils/password";
import { accountRows, resolveTab } from "../utils/account";
import { MESSAGES, SETTINGS_TAB } from "../constant/constants";

describe("passwordChecks", () => {
  it("marks every rule unmet for an empty password", () => {
    const checks = passwordChecks("");
    expect(checks.map((check) => check.id)).toEqual(["length", "upper", "number", "symbol"]);
    expect(checks.every((check) => !check.met)).toBe(true);
  });

  it("marks each rule as it is met", () => {
    const met = (value) => passwordChecks(value).filter((check) => check.met).map((check) => check.id);
    expect(met("abcdefgh")).toEqual(["length"]);
    expect(met("Abcdefgh")).toEqual(["length", "upper"]);
    expect(met("Abcdefg1")).toEqual(["length", "upper", "number"]);
    expect(met("Abcdef1!")).toEqual(["length", "upper", "number", "symbol"]);
    expect(met("A1!")).toEqual(["upper", "number", "symbol"]);
  });
});

describe("passwordError", () => {
  const valid = { current: "Old-pass1", next: "New-pass1!", confirm: "New-pass1!" };

  it("accepts a complete, strong and confirmed password", () => {
    expect(passwordError(valid)).toBeNull();
  });

  it.each([
    [{ ...valid, current: "" }, MESSAGES.PASSWORDS_MISSING],
    [{ ...valid, next: "", confirm: "" }, MESSAGES.PASSWORDS_MISSING],
    [{ ...valid, next: "weak", confirm: "weak" }, MESSAGES.PASSWORD_WEAK],
    [{ ...valid, confirm: "Other-pass1!" }, MESSAGES.PASSWORDS_MISMATCH],
    [{ current: "New-pass1!", next: "New-pass1!", confirm: "New-pass1!" }, MESSAGES.PASSWORD_SAME],
  ])("rejects %o", (values, message) => {
    expect(passwordError(values)).toBe(message);
  });

  it("builds the request body the server expects", () => {
    expect(toPasswordPayload(valid)).toEqual({
      currentPassword: "Old-pass1",
      newPassword: "New-pass1!",
      confirmPassword: "New-pass1!",
    });
  });
});

describe("resolveTab", () => {
  it("keeps a known tab and falls back to Account otherwise", () => {
    expect(resolveTab("security")).toBe(SETTINGS_TAB.SECURITY);
    expect(resolveTab("subscription")).toBe(SETTINGS_TAB.SUBSCRIPTION);
    expect(resolveTab("nope")).toBe(SETTINGS_TAB.ACCOUNT);
    expect(resolveTab(null)).toBe(SETTINGS_TAB.ACCOUNT);
  });
});

describe("accountRows", () => {
  it("lists the account fields, with a dash for empty ones", () => {
    const rows = accountRows({ name: "Ana Lee", email: "ana@example.com", company: "Lab" });
    expect(rows.map((row) => row.id)).toEqual(["name", "email", "phone", "title", "company", "location"]);
    expect(Object.fromEntries(rows.map((row) => [row.id, row.value]))).toEqual({
      name: "Ana Lee",
      email: "ana@example.com",
      phone: "—",
      title: "—",
      company: "Lab",
      location: "—",
    });
  });
});
