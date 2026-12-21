import { afterEach, expect, test, vi } from "vitest";
import { api, ApiError, apiFile, isUnauthorized } from "./client";

function mockResponse(status: number, body: unknown) {
  const response = Response.json(body, { status });
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

test("sends the token to the same-origin API", async () => {
  const fetchMock = mockResponse(200, { status: "ok" });

  const result = await api("/invoices", "synthetic-token");
  const [url, init] = fetchMock.mock.calls[0];
  expect(result).toEqual({ status: "ok" });
  expect(url).toBe("/api/invoices");
  expect(init.headers.get("Authorization")).toBe("Bearer synthetic-token");
});

test("sends no authorization without a token", async () => {
  const fetchMock = mockResponse(200, {});

  await api("/auth/token");
  const init = fetchMock.mock.calls[0][1];
  expect(init.headers.has("Authorization")).toBe(false);
});

test("sends JSON by default", async () => {
  const fetchMock = mockResponse(200, {});

  await api("/invoices");
  const init = fetchMock.mock.calls[0][1];
  expect(init.headers.get("Content-Type")).toBe("application/json");
});

test("keeps the content type of the caller", async () => {
  const fetchMock = mockResponse(201, {});

  await api("/documents", "synthetic-token", { headers: { "Content-Type": "application/pdf" } });
  const init = fetchMock.mock.calls[0][1];
  expect(init.headers.get("Content-Type")).toBe("application/pdf");
});

test("fails with the status of an unsuccessful response", async () => {
  mockResponse(503, {});

  const request = api("/invoices");
  await expect(request).rejects.toMatchObject({ status: 503 });
});

test("recognizes only a 401 as unauthorized", () => {
  const unauthorized = new ApiError(401);
  const unavailable = new ApiError(503);
  expect(isUnauthorized(unauthorized)).toBe(true);
  expect(isUnauthorized(unavailable)).toBe(false);
});

test("loads a file with the token", async () => {
  const response = new Response("%PDF-1.4", { headers: { "Content-Type": "application/pdf" } });
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchMock);

  const file = await apiFile("/documents/1/content", "synthetic-token");
  const init = fetchMock.mock.calls[0][1];
  expect(await file.text()).toBe("%PDF-1.4");
  expect(init.headers.get("Authorization")).toBe("Bearer synthetic-token");
});
