import { renderHook } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { useApi } from "@/lib/api/use-api";
import { useInvoice } from "./use-invoice";

vi.mock("@/lib/api/use-api", () => ({ useApi: vi.fn() }));

function mockResponse(errorStatus: number | null) {
  const failed = errorStatus !== null;
  vi.mocked(useApi).mockReturnValue({ data: null, failed, errorStatus, reload: vi.fn() });
}

beforeEach(() => {
  vi.resetAllMocks();
});

test("requests the invoice by its encoded id", () => {
  mockResponse(null);

  renderHook(() => useInvoice("a/b"));
  expect(useApi).toHaveBeenCalledWith("/invoices/a%2Fb");
});

test.each([404, 422])("treats status %i as a missing invoice", (status) => {
  mockResponse(status);

  const { result } = renderHook(() => useInvoice("missing"));
  expect(result.current.notFound).toBe(true);
});

test("does not treat a server error as a missing invoice", () => {
  mockResponse(503);

  const { result } = renderHook(() => useInvoice("synthetic"));
  expect(result.current.notFound).toBe(false);
  expect(result.current.failed).toBe(true);
});
