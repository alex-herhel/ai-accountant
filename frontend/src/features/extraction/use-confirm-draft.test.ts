import { act, renderHook } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { api, ApiError } from "@/lib/api/client";
import { getToken, saveToken } from "@/lib/api/session";
import type { DraftValues } from "./types";
import { useConfirmDraft } from "./use-confirm-draft";

const router = vi.hoisted(() => ({ replace: vi.fn(), push: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock(import("@/lib/api/client"), async (importOriginal) => {
  const original = await importOriginal();
  return { ...original, api: vi.fn() };
});

const VALUES: DraftValues = {
  supplier: "Synthetic Supplies",
  invoice_number: "S-100",
  issue_date: "2026-11-05",
  currency: "EUR",
  subtotal: "1000.00",
  tax: "190.00",
  total: "1190.00",
  category: "office_supplies",
};

beforeEach(() => {
  vi.resetAllMocks();
  sessionStorage.clear();
  saveToken("synthetic-token");
});

async function confirmDraft() {
  const { result } = renderHook(() => useConfirmDraft("1"));
  await act(() => result.current.confirm(VALUES));
  return result;
}

test("sends the reviewed values and opens the new invoice", async () => {
  vi.mocked(api).mockResolvedValue({ id: "7" });

  const result = await confirmDraft();
  const [path, token, init] = vi.mocked(api).mock.calls[0];
  expect(path).toBe("/documents/1/invoice");
  expect(token).toBe("synthetic-token");
  expect(init).toEqual({ method: "POST", body: JSON.stringify(VALUES) });
  expect(router.push).toHaveBeenCalledWith("/invoices/7");
  expect(result.current.confirming).toBe(true);
});

test.each([
  [409, "This document already has an invoice, or its fields were not extracted."],
  [422, "Check the fields: all are required"],
  [500, "Could not create the invoice. Check the API connection."],
])("explains the status %i and allows another try", async (status, message) => {
  const rejection = new ApiError(status);
  vi.mocked(api).mockRejectedValue(rejection);

  const result = await confirmDraft();
  expect(result.current.error).toContain(message);
  expect(result.current.confirming).toBe(false);
  expect(router.push).not.toHaveBeenCalled();
});

test("explains a network failure", async () => {
  const offline = new TypeError("Failed to fetch");
  vi.mocked(api).mockRejectedValue(offline);

  const result = await confirmDraft();
  expect(result.current.error).toBe("Could not create the invoice. Check the API connection.");
});

test("removes a rejected token and redirects to the login page", async () => {
  const unauthorized = new ApiError(401);
  vi.mocked(api).mockRejectedValue(unauthorized);

  await confirmDraft();
  expect(getToken()).toBeNull();
  expect(router.replace).toHaveBeenCalledWith("/login");
});

test("redirects to the login page without a token", async () => {
  sessionStorage.clear();

  await confirmDraft();
  expect(api).not.toHaveBeenCalled();
  expect(router.replace).toHaveBeenCalledWith("/login");
});
