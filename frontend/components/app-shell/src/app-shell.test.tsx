import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { AppShell } from "./app-shell";

test("shows the page inside the main area", () => {
  render(
    <AppShell homeHref="/dashboard" links={[]} onSignOut={vi.fn()}>
      Page content
    </AppShell>,
  );

  const main = screen.getByRole("main");
  expect(main.textContent).toContain("Page content");
});

test("renders nothing without page content", () => {
  const { container } = render(
    <AppShell homeHref="/dashboard" links={[]} onSignOut={vi.fn()}>
      {null}
    </AppShell>,
  );
  expect(container.innerHTML).toBe("");
});
