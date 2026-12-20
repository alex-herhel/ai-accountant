import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Button } from "./button";

test("reports a click", () => {
  const onClick = vi.fn();
  render(<Button onClick={onClick}>Sign out</Button>);

  const button = screen.getByRole("button", { name: "Sign out" });
  fireEvent.click(button);
  expect(onClick).toHaveBeenCalledOnce();
});

test("ignores clicks when disabled", () => {
  const onClick = vi.fn();
  render(
    <Button disabled onClick={onClick}>
      Sign in
    </Button>,
  );

  const button = screen.getByRole("button", { name: "Sign in" });
  fireEvent.click(button);
  expect(onClick).not.toHaveBeenCalled();
});

test("renders nothing without a label", () => {
  const { container } = render(<Button>{""}</Button>);
  expect(container.innerHTML).toBe("");
});
