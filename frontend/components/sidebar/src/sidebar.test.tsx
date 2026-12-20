import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Sidebar } from "./sidebar";
import { styles } from "./sidebar.styles";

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
