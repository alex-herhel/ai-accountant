import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { PageHeader } from "./page-header";

test("shows the title as the main heading", () => {
  render(<PageHeader eyebrow="Workspace" title="Invoices" description="Browse invoices." />);

  const heading = screen.getByRole("heading", { level: 1, name: "Invoices" });
  expect(heading).toBeDefined();
});

test.each([
  ["", "Invoices", "Browse invoices."],
  ["Workspace", "", "Browse invoices."],
  ["Workspace", "Invoices", ""],
])("renders nothing when a text is empty: %j, %j, %j", (eyebrow, title, description) => {
  const { container } = render(
    <PageHeader eyebrow={eyebrow} title={title} description={description} />,
  );
  expect(container.innerHTML).toBe("");
});

test("shows the action next to the title", () => {
  render(
    <PageHeader
      eyebrow="Workspace"
      title="Invoices"
      description="Browse invoices."
      action={<button type="button">View invoices</button>}
    />,
  );

  const action = screen.getByRole("button", { name: "View invoices" });
  expect(action).toBeDefined();
});
