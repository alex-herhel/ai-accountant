import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Topbar } from "./topbar";

test("shows the user with an initial", () => {
  render(<Topbar email="demo@example.com" onSignOut={vi.fn()} />);

  const email = screen.getByText("demo@example.com");
  const initial = screen.getByText("D");
  expect(email).toBeDefined();
  expect(initial).toBeDefined();
});

test("allows signing out before the user is loaded", () => {
  const onSignOut = vi.fn();
  render(<Topbar onSignOut={onSignOut} />);

  const button = screen.getByRole("button", { name: "Sign out" });
  fireEvent.click(button);
  expect(onSignOut).toHaveBeenCalledOnce();
});

test("renders nothing without a sign-out handler", () => {
  const onSignOut = undefined as unknown as () => void;

  const { container } = render(<Topbar email="demo@example.com" onSignOut={onSignOut} />);
  expect(container.innerHTML).toBe("");
});
