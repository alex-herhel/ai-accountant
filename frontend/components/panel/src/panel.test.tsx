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
