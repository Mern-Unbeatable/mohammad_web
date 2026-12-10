import { describe, expect, it } from "vitest";
import {
  addUniqueCategory,
  isDuplicateCategory,
  parsePrice,
  priceText,
  sameList,
  saveLabel,
  tiersChanged,
  toTierForm,
  toTierPayload,
} from "../utils/settingsForm";

describe("unsaved-change helpers", () => {
  it("compares lists by entries and order", () => {
    expect(sameList(["a", "b"], ["a", "b"])).toBe(true);
    expect(sameList(["a", "b"], ["b", "a"])).toBe(false);
    expect(sameList(["a"], ["a", "b"])).toBe(false);
    expect(sameList(null, [])).toBe(false);
  });

  it("detects a changed tier price, ignoring surrounding spaces", () => {
    const saved = [{ id: "d1", label: "1 day", price: "5" }];
    expect(tiersChanged(saved, saved)).toBe(false);
    expect(tiersChanged([{ ...saved[0], price: " 5 " }], saved)).toBe(false);
    expect(tiersChanged([{ ...saved[0], price: "6" }], saved)).toBe(true);
    expect(tiersChanged([], saved)).toBe(true);
  });

  it("spots a category that is already listed", () => {
    expect(isDuplicateCategory(["News"], " News ")).toBe(true);
    expect(isDuplicateCategory(["News"], "Events")).toBe(false);
    expect(isDuplicateCategory(["News"], "  ")).toBe(false);
  });
});

describe("price helpers", () => {
  it("prints null / undefined as empty", () => {
    expect(priceText(null)).toBe("");
    expect(priceText(undefined)).toBe("");
    expect(priceText(0)).toBe("0");
  });

  it("parses non-negative numbers only", () => {
    expect(parsePrice(" 9.5 ")).toBe(9.5);
    expect(parsePrice("0")).toBe(0);
    expect(parsePrice("")).toBeNull();
    expect(parsePrice("-1")).toBeNull();
    expect(parsePrice("abc")).toBeNull();
  });
});

describe("sponsored tiers", () => {
  it("turns API tiers into editable rows", () => {
    expect(toTierForm([{ id: "d1", label: "1 day", price: 5 }])).toEqual([
      { id: "d1", label: "1 day", price: "5" },
    ]);
    expect(toTierForm(null)).toEqual([]);
  });

  it("builds the payload and reports the first invalid row", () => {
    const rows = [
      { id: "d1", label: "1 day", price: "5" },
      { id: "d7", label: "7 days", price: "x" },
    ];
    const { tiers, invalid } = toTierPayload(rows);
    expect(tiers).toEqual([
      { id: "d1", price: 5 },
      { id: "d7", price: null },
    ]);
    expect(invalid.label).toBe("7 days");
    expect(toTierPayload([rows[0]]).invalid).toBeUndefined();
  });
});

describe("addUniqueCategory", () => {
  it("adds trimmed new values only", () => {
    expect(addUniqueCategory(["A"], " B ")).toEqual(["A", "B"]);
    expect(addUniqueCategory(["A"], "A")).toEqual(["A"]);
    expect(addUniqueCategory(["A"], "  ")).toEqual(["A"]);
  });
});

describe("saveLabel", () => {
  it("shows Saving… while saving", () => {
    expect(saveLabel(true)).toBe("Saving…");
    expect(saveLabel(false)).toBe("Save");
    expect(saveLabel(false, "Save categories")).toBe("Save categories");
  });
});
