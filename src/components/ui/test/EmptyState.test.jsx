import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import EmptyState from "../EmptyState";

describe("EmptyState", () => {
  it("renders the icon, title, and message", () => {
    const html = renderToStaticMarkup(
      <EmptyState message="No general posts found for this filter." />,
    );
    expect(html).toContain("<svg");
    expect(html).toContain("You&#x27;re all caught up");
    expect(html).toContain("No general posts found for this filter.");
  });
});
