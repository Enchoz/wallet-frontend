import { afterEach, describe, expect, it, vi } from "vitest";
import { request, resolveBaseUrl } from "./client";
import { getWalletByUsername } from "./wallets";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("resolveBaseUrl", () => {
  it("defaults to the local API and strips a trailing slash", () => {
    expect(resolveBaseUrl(undefined)).toBe("http://localhost:8080");
    expect(resolveBaseUrl("  ")).toBe("http://localhost:8080");
    expect(resolveBaseUrl("http://localhost:9090/")).toBe("http://localhost:9090");
  });
});

describe("request", () => {
  it("throws a network error when the API cannot be reached", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("failed")));

    await expect(request("/api/wallets")).rejects.toEqual({
      status: 0,
      code: "NETWORK",
      message: "Could not reach the wallet API.",
      fields: [],
    });
  });

  it("throws the parsed error body and keeps field messages", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 409,
        json: async () => ({
          code: "USERNAME_TAKEN",
          message: "Username is already in use.",
          fields: [{ field: "username", message: "already taken" }],
        }),
      }),
    );

    await expect(
      request("/api/wallets", { method: "POST", body: { username: "ada", fullName: "Ada" } }),
    ).rejects.toEqual({
      status: 409,
      code: "USERNAME_TAKEN",
      message: "Username is already in use.",
      fields: [{ field: "username", message: "already taken" }],
    });
  });

  it("keeps the HTTP status when the error body is not JSON", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 502,
        json: async () => {
          throw new SyntaxError("not json");
        },
      }),
    );

    await expect(request("/api/wallets")).rejects.toMatchObject({
      status: 502,
      code: "INTERNAL_ERROR",
      fields: [],
    });
  });

  it("sends an idempotency key only when the caller provides one", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ id: "wallet-1" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await request("/api/wallets/wallet-1/funds", {
      method: "POST",
      body: { amount: "10.00" },
      idempotencyKey: "key-1",
    });

    const funded = requestInit(fetchMock);
    expect(funded.headers["Content-Type"]).toBe("application/json");
    expect(funded.headers["Idempotency-Key"]).toBe("key-1");
    expect(funded.body).toBe(JSON.stringify({ amount: "10.00" }));

    await request("/api/wallets/wallet-1");

    const loaded = requestInit(fetchMock, 1);
    expect(loaded.headers["Idempotency-Key"]).toBeUndefined();
    expect(loaded.body).toBeUndefined();
  });
});

describe("getWalletByUsername", () => {
  it("encodes the username in the path", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ id: "wallet-1" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await getWalletByUsername("ada/l");

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "http://localhost:8080/api/wallets/by-username/ada%2Fl",
    );
  });
});

function requestInit(fetchMock: ReturnType<typeof vi.fn>, index = 0): {
  headers: Record<string, string>;
  body: RequestInit["body"];
} {
  const init = fetchMock.mock.calls[index]?.[1] as RequestInit | undefined;
  if (!init || !init.headers || typeof init.headers !== "object" || init.headers instanceof Headers) {
    throw new Error("Expected a plain headers object on the fetch call.");
  }
  return {
    headers: init.headers as Record<string, string>,
    body: init.body,
  };
}
