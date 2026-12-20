import { describe, expect, it } from "vitest";
import {
  buildShareMessage,
  resolveSelectedRecipients,
  shareSendLabel,
} from "./SharePostModal";

const amira = { id: "u1", name: "Amira Novak" };
const clara = { id: "u2", name: "Clara Vermeulen" };

describe("share post helpers", () => {
  it("keeps chosen people after search results no longer include them", () => {
    expect(resolveSelectedRecipients([clara], ["u1", "u2"], [amira])).toEqual([
      amira,
      clara,
    ]);
    expect(resolveSelectedRecipients([amira, clara], ["u1"], [])).toEqual([amira]);
    expect(resolveSelectedRecipients([clara], ["u1"], [])).toEqual([]);
  });

  it("puts an optional note above the post link", () => {
    const url = "http://localhost:5173/feed?post=abc";
    expect(buildShareMessage("  ", url)).toBe(`Shared a post with you: ${url}`);
    expect(buildShareMessage("Worth a look", url)).toBe(
      `Worth a look\n\nShared a post with you: ${url}`,
    );
  });

  it("names one person, or counts several", () => {
    expect(shareSendLabel([amira])).toBe("Send to Amira");
    expect(shareSendLabel([amira, clara])).toBe("Send to 2 people");
  });
});
