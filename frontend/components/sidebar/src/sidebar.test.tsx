import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Sidebar } from "./sidebar";
import { styles } from "./styles";

const LINKS = [
  { label: "Overview", href: "/dashboard" },
  { label: "Invoices", href: "/invoices" },
];

test("highlights only the active link", () => {
  render(<Sidebar homeHref="/dashboard" links={LINKS} activeHref="/invoices" />);

  const overview = screen.getByRole("link", { name: "Overview" });
  const invoices = screen.getByRole("link", { name: "Invoices" });
  expect(overview.className).toBe(styles.link);
  expect(invoices.className).toBe(styles.activeLink);
});

test("renders nothing without a home address", () => {
  const { container } = render(<Sidebar homeHref="" links={LINKS} />);
  expect(container.innerHTML).toBe("");
});

test("renders nothing without a list of links", () => {
  const links = null as unknown as typeof LINKS;

  const { container } = render(<Sidebar homeHref="/dashboard" links={links} />);
  expect(container.innerHTML).toBe("");
});

test("skips incomplete links", () => {
  const incompleteLinks = [...LINKS, { label: "", href: "/empty" }, null];
  const links = incompleteLinks as typeof LINKS;
  render(<Sidebar homeHref="/dashboard" links={links} />);

  const empty = document.querySelector('a[href="/empty"]');
  expect(empty).toBeNull();
});
