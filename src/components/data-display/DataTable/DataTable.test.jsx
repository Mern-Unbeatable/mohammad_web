import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Eye, Trash2 } from "lucide-react";
import DataTable from "./DataTable";

const columns = [{ key: "name", header: "Name" }];
const data = [{ id: "1", name: "Ana" }];
const actions = [
  { id: "details", label: "See Details", icon: Eye },
  { id: "remove", label: "Remove", icon: Trash2 },
];

const render = (props) =>
  renderToStaticMarkup(
    <DataTable columns={columns} data={data} showActions getActions={() => actions} {...props} />,
  );

describe("DataTable row actions", () => {
  it("keeps every action in the menu by default", () => {
    const html = render();
    expect(html.match(/aria-haspopup="menu"/g)).toHaveLength(1);
    expect(html).not.toContain('aria-label="See Details"');
  });

  it("shows the quick action as an icon button beside the menu", () => {
    const html = render({ quickActionId: "details" });
    expect(html).toContain('aria-label="See Details"');
    expect(html).toContain('title="See Details"');
    expect(html.match(/aria-haspopup="menu"/g)).toHaveLength(1);
    expect(html.indexOf('aria-label="See Details"')).toBeLessThan(html.indexOf("aria-haspopup"));
  });

  it("drops the menu when the quick action is the only action", () => {
    const html = render({ quickActionId: "details", getActions: () => [actions[0]] });
    expect(html).toContain('aria-label="See Details"');
    expect(html).not.toContain("aria-haspopup");
  });

  it("falls back to the plain menu when the quick action id is unknown", () => {
    const html = render({ quickActionId: "nope" });
    expect(html).not.toContain('aria-label="See Details"');
    expect(html.match(/aria-haspopup="menu"/g)).toHaveLength(1);
  });
});
