import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { api, ApiError } from "./client";
import { getToken, saveToken } from "./session";
import { useApi } from "./use-api";

const router = vi.hoisted(() => ({ replace: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock(import("./client"), async (importOriginal) => {
  const original = await importOriginal();
  return { ...original, api: vi.fn() };
});

beforeEach(() => {
  vi.resetAllMocks();
  sessionStorage.clear();
});

test("returns the loaded data", async () => {
  saveToken("synthetic-token");
  vi.mocked(api).mockResolvedValue(["invoice"]);

  const { result } = renderHook(() => useApi("/invoices"));
  await waitFor(() => expect(result.current.data).toEqual(["invoice"]));
  expect(api).toHaveBeenCalledWith("/invoices", "synthetic-token");
});

test("redirects to the login page without a token", () => {
  renderHook(() => useApi("/invoices"));
  expect(router.replace).toHaveBeenCalledWith("/login");
  expect(api).not.toHaveBeenCalled();
});

test("removes a rejected token and redirects to the login page", async () => {
  saveToken("expired-token");
  const unauthorized = new ApiError(401);
  vi.mocked(api).mockRejectedValue(unauthorized);

  renderHook(() => useApi("/invoices"));
  await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/login"));
  expect(getToken()).toBeNull();
});

test("keeps the session when the API is unavailable", async () => {
  saveToken("synthetic-token");
  const unavailable = new ApiError(503);
  vi.mocked(api).mockRejectedValue(unavailable);

  const { result } = renderHook(() => useApi("/invoices"));
  await waitFor(() => expect(result.current.failed).toBe(true));
  expect(getToken()).toBe("synthetic-token");
  expect(router.replace).not.toHaveBeenCalled();
});

test("reports the status of a failed request", async () => {
  saveToken("synthetic-token");
  const notFound = new ApiError(404);
  vi.mocked(api).mockRejectedValue(notFound);

  const { result } = renderHook(() => useApi("/invoices/missing"));
  await waitFor(() => expect(result.current.errorStatus).toBe(404));
});

test("reports no status when the API is not reached", async () => {
  saveToken("synthetic-token");
  const offline = new TypeError("Failed to fetch");
  vi.mocked(api).mockRejectedValue(offline);

  const { result } = renderHook(() => useApi("/invoices"));
  await waitFor(() => expect(result.current.failed).toBe(true));
  expect(result.current.errorStatus).toBeNull();
});

test("requests the data again on reload", async () => {
  saveToken("synthetic-token");
  vi.mocked(api).mockResolvedValueOnce(["first"]).mockResolvedValueOnce(["first", "second"]);

  const { result } = renderHook(() => useApi("/documents"));
  await waitFor(() => expect(result.current.data).toEqual(["first"]));

  act(() => result.current.reload());
  await waitFor(() => expect(result.current.data).toEqual(["first", "second"]));
  expect(api).toHaveBeenCalledTimes(2);
});

test("loads with the given loader", async () => {
  saveToken("synthetic-token");
  const load = vi.fn().mockResolvedValue("file");

  const { result } = renderHook(() => useApi("/documents/1/content", load));
  await waitFor(() => expect(result.current.data).toBe("file"));
  expect(load).toHaveBeenCalledWith("/documents/1/content", "synthetic-token");
  expect(api).not.toHaveBeenCalled();
});
