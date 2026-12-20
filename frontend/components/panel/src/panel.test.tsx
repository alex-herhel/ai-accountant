import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Panel } from "./panel";

test("shows the title, the aside, and the content", () => {
  render(
    <Panel title="All invoices" aside="6 records">
      Content
    </Panel>,
  );

  const panel = screen.getByText("Content");
  expect(panel.textContent).toBe("All invoices6 recordsContent");
});

test("renders nothing without a title", () => {
  const { container } = render(<Panel title="">Content</Panel>);
  expect(container.innerHTML).toBe("");
});

test("renders nothing without content", () => {
  const { container } = render(<Panel title="All invoices">{null}</Panel>);
  expect(container.innerHTML).toBe("");
});

test("shows no aside when it is not given", () => {
  render(<Panel title="All invoices">Content</Panel>);

  const panel = screen.getByText("Content");
  expect(panel.textContent).toBe("All invoicesContent");
});
