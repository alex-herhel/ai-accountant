import { act, renderHook } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { api, ApiError } from "@/lib/api/client";
import { getToken } from "@/lib/api/session";
import { INVALID_CREDENTIALS_MESSAGE, SIGN_IN_FAILED_MESSAGE } from "./constants";
import { useSignIn } from "./use-sign-in";

const CREDENTIALS = { email: "demo@example.com", password: "synthetic-password" };
const router = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock(import("@/lib/api/client"), async (importOriginal) => {
  const original = await importOriginal();
  return { ...original, api: vi.fn() };
});

beforeEach(() => {
  vi.resetAllMocks();
  sessionStorage.clear();
});

test("saves the token and opens the dashboard", async () => {
  vi.mocked(api).mockResolvedValue({ access_token: "synthetic-token" });

  const { result } = renderHook(() => useSignIn());
  await act(() => result.current.signIn(CREDENTIALS));
  expect(getToken()).toBe("synthetic-token");
  expect(router.push).toHaveBeenCalledWith("/dashboard");
});

test.each([
  [401, INVALID_CREDENTIALS_MESSAGE],
  [503, SIGN_IN_FAILED_MESSAGE],
])("explains a failure with status %i", async (status, message) => {
  const failure = new ApiError(status);
  vi.mocked(api).mockRejectedValue(failure);

  const { result } = renderHook(() => useSignIn());
  await act(() => result.current.signIn(CREDENTIALS));
  expect(result.current.error).toBe(message);
  expect(result.current.submitting).toBe(false);
  expect(getToken()).toBeNull();
});
