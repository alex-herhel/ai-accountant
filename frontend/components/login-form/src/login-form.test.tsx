import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { LoginForm } from "./login-form";

test("passes on the entered email and password", () => {
  const onSubmit = vi.fn();
  render(<LoginForm onSubmit={onSubmit} />);

  const email = screen.getByLabelText("Email");
  const password = screen.getByLabelText("Password");
  const button = screen.getByRole("button", { name: "Sign in" });
  fireEvent.change(email, { target: { value: "demo@example.com" } });
  fireEvent.change(password, { target: { value: "synthetic-password" } });
  fireEvent.click(button);

  const credentials = { email: "demo@example.com", password: "synthetic-password" };
  expect(onSubmit).toHaveBeenCalledWith(credentials);
});

test("announces an error", () => {
  render(<LoginForm error="Invalid email or password." onSubmit={vi.fn()} />);

  const alert = screen.getByRole("alert");
  expect(alert.textContent).toBe("Invalid email or password.");
});

test("cannot be sent twice", () => {
  render(<LoginForm submitting onSubmit={vi.fn()} />);

  const button = screen.getByRole<HTMLButtonElement>("button", { name: "Signing in…" });
  expect(button.disabled).toBe(true);
});

test("renders nothing without a submit handler", () => {
  const onSubmit = undefined as unknown as () => void;

  const { container } = render(<LoginForm onSubmit={onSubmit} />);
  expect(container.innerHTML).toBe("");
});
