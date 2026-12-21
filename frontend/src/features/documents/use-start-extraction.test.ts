import { act, renderHook } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { api, ApiError } from "@/lib/api/client";
import { getToken, saveToken } from "@/lib/api/session";
import { useStartExtraction } from "./use-start-extraction";

const router = vi.hoisted(() => ({ replace: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock(import("@/lib/api/client"), async (importOriginal) => {
  const original = await importOriginal();
  return { ...original, api: vi.fn() };
});

beforeEach(() => {
  vi.resetAllMocks();
  sessionStorage.clear();
  saveToken("synthetic-token");
});

async function extractDocument(onExtracted = vi.fn()) {
  const { result } = renderHook(() => useStartExtraction(onExtracted));
  await act(() => result.current.extract("7"));
  return result;
}

test("starts the extraction of the document and reports it", async () => {
  vi.mocked(api).mockResolvedValue({});
  const onExtracted = vi.fn();

  const result = await extractDocument(onExtracted);
  expect(api).toHaveBeenCalledWith("/documents/7/extraction", "synthetic-token", {
    method: "POST",
  });
  expect(onExtracted).toHaveBeenCalled();
  expect(result.current.extractingId).toBeNull();
});

test("marks the document while its fields are read", async () => {
  let finish = () => {};
  const pending = new Promise<void>((resolve) => (finish = resolve));
  vi.mocked(api).mockReturnValue(pending);
  const { result } = renderHook(() => useStartExtraction(vi.fn()));

  let request = Promise.resolve();
  act(() => {
    request = result.current.extract("7");
  });
  expect(result.current.extractingId).toBe("7");

  await act(async () => {
    finish();
    await request;
  });
  expect(result.current.extractingId).toBeNull();
});

test.each([
  [502, "The AI service could not read this document. See the API log for details."],
  [503, "The AI service is not available. Try again later."],
  [500, "Could not extract the fields. Check the API connection."],
])("explains the status %i", async (status, message) => {
  const rejection = new ApiError(status);
  vi.mocked(api).mockRejectedValue(rejection);
  const onExtracted = vi.fn();

  const result = await extractDocument(onExtracted);
  expect(result.current.error).toBe(message);
  expect(onExtracted).not.toHaveBeenCalled();
});

test("explains a network failure", async () => {
  const offline = new TypeError("Failed to fetch");
  vi.mocked(api).mockRejectedValue(offline);

  const result = await extractDocument();
  expect(result.current.error).toBe("Could not extract the fields. Check the API connection.");
});

test("removes a rejected token and redirects to the login page", async () => {
  const unauthorized = new ApiError(401);
  vi.mocked(api).mockRejectedValue(unauthorized);

  await extractDocument();
  expect(getToken()).toBeNull();
  expect(router.replace).toHaveBeenCalledWith("/login");
});

test("redirects to the login page without a token", async () => {
  sessionStorage.clear();

  await extractDocument();
  expect(api).not.toHaveBeenCalled();
  expect(router.replace).toHaveBeenCalledWith("/login");
});
