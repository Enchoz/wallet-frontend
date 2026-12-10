import { apiErrorFromBody, networkError } from "./errors";

const DEFAULT_BASE_URL = "http://localhost:8080";

export function resolveBaseUrl(configured: string | undefined): string {
  const trimmed = configured?.trim();
  const base = trimmed && trimmed.length > 0 ? trimmed : DEFAULT_BASE_URL;
  return base.replace(/\/+$/, "");
}

export function apiBaseUrl(): string {
  return resolveBaseUrl(import.meta.env.VITE_API_BASE_URL);
}

export type RequestOptions = {
  method?: "GET" | "POST";
  body?: unknown;
  idempotencyKey?: string;
};

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };
  if (options.idempotencyKey) {
    headers["Idempotency-Key"] = options.idempotencyKey;
  }

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl()}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw networkError();
  }

  if (response.ok) {
    return (await response.json()) as T;
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    body = undefined;
  }
  throw apiErrorFromBody(response.status, body);
}
