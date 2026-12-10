import type { ApiError, FieldError } from "./types";

export function isApiError(value: unknown): value is ApiError {
  if (!value || typeof value !== "object") {
    return false;
  }
  const candidate = value as Partial<ApiError>;
  return (
    typeof candidate.status === "number" &&
    typeof candidate.code === "string" &&
    typeof candidate.message === "string" &&
    Array.isArray(candidate.fields)
  );
}

export function networkError(): ApiError {
  return {
    status: 0,
    code: "NETWORK",
    message: "Could not reach the wallet API.",
    fields: [],
  };
}

export function asApiError(value: unknown): ApiError {
  if (isApiError(value)) {
    return value;
  }
  return networkError();
}

export function apiErrorFromBody(status: number, body: unknown): ApiError {
  if (!body || typeof body !== "object") {
    return {
      status,
      code: status >= 500 ? "INTERNAL_ERROR" : "REQUEST_FAILED",
      message:
        status >= 500 ? "The wallet API failed." : "The wallet API rejected the request.",
      fields: [],
    };
  }

  const record = body as Record<string, unknown>;
  const code =
    typeof record.code === "string" && record.code.length > 0 ? record.code : "REQUEST_FAILED";
  const message =
    typeof record.message === "string" && record.message.length > 0
      ? record.message
      : "The wallet API rejected the request.";

  return {
    status,
    code,
    message,
    fields: fieldErrors(record.fields),
  };
}

function fieldErrors(value: unknown): FieldError[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const errors: FieldError[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") {
      continue;
    }
    const record = item as Record<string, unknown>;
    const field = typeof record.field === "string" ? record.field : "";
    const message = typeof record.message === "string" ? record.message : "";
    if (field.length === 0 && message.length === 0) {
      continue;
    }
    errors.push({ field, message });
  }
  return errors;
}
