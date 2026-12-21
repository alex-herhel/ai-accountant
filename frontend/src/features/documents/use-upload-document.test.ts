import { act, renderHook } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { api, ApiError } from "@/lib/api/client";
import { getToken, saveToken } from "@/lib/api/session";
import { useUploadDocument } from "./use-upload-document";

const router = vi.hoisted(() => ({ replace: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock(import("@/lib/api/client"), async (importOriginal) => {
  const original = await importOriginal();
  return { ...original, api: vi.fn() };
});

const FILE = new File(["%PDF-1.4"], "synthetic invoice.pdf", { type: "application/pdf" });

beforeEach(() => {
  vi.resetAllMocks();
  sessionStorage.clear();
  saveToken("synthetic-token");
});

async function uploadFile(onUploaded = vi.fn()) {
  const { result } = renderHook(() => useUploadDocument(onUploaded));
  await act(() => result.current.upload(FILE));
  return result;
}

test("sends the PDF with its name and reports the upload", async () => {
  vi.mocked(api).mockResolvedValue({});
  const onUploaded = vi.fn();

  const result = await uploadFile(onUploaded);
  const [path, token, init] = vi.mocked(api).mock.calls[0];
  expect(path).toBe("/documents?filename=synthetic+invoice.pdf");
  expect(token).toBe("synthetic-token");
  expect(init).toMatchObject({ method: "POST", body: FILE });
  expect(onUploaded).toHaveBeenCalled();
  expect(result.current.error).toBe("");
});

test.each([
  [413, "The file is too large. Choose a PDF of up to 10 MB."],
  [415, "Choose a complete PDF file with a .pdf name."],
  [422, "Choose a complete PDF file with a .pdf name."],
  [503, "Could not upload the document. Check the API connection."],
])("explains the status %i", async (status, message) => {
  const rejection = new ApiError(status);
  vi.mocked(api).mockRejectedValue(rejection);
  const onUploaded = vi.fn();

  const result = await uploadFile(onUploaded);
  expect(result.current.error).toBe(message);
  expect(result.current.uploading).toBe(false);
  expect(onUploaded).not.toHaveBeenCalled();
});

test("explains a network failure", async () => {
  const offline = new TypeError("Failed to fetch");
  vi.mocked(api).mockRejectedValue(offline);

  const result = await uploadFile();
  expect(result.current.error).toBe("Could not upload the document. Check the API connection.");
});

test("rejects a too large file without sending it", async () => {
  const content = new Uint8Array(10 * 1024 * 1024 + 1);
  const largeFile = new File([content], "large.pdf", { type: "application/pdf" });
  const { result } = renderHook(() => useUploadDocument(vi.fn()));

  await act(() => result.current.upload(largeFile));
  expect(result.current.error).toBe("The file is too large. Choose a PDF of up to 10 MB.");
  expect(api).not.toHaveBeenCalled();
});

test("removes a rejected token and redirects to the login page", async () => {
  const unauthorized = new ApiError(401);
  vi.mocked(api).mockRejectedValue(unauthorized);

  await uploadFile();
  expect(getToken()).toBeNull();
  expect(router.replace).toHaveBeenCalledWith("/login");
});

test("redirects to the login page without a token", async () => {
  sessionStorage.clear();

  await uploadFile();
  expect(api).not.toHaveBeenCalled();
  expect(router.replace).toHaveBeenCalledWith("/login");
});
