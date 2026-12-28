const API_BASE_URL = "/api";

export type ApiMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface ApiErrorOptions {
  code?: string;
  fieldErrors?: Record<string, string>;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly fieldErrors?: Record<string, string>;

  constructor(status: number, message: string, options?: ApiErrorOptions) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    if (options?.code !== undefined) {
      this.code = options.code;
    }
    if (options?.fieldErrors !== undefined) {
      this.fieldErrors = options.fieldErrors;
    }
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export interface ApiRequestOptions {
  method?: ApiMethod;
  body?: unknown;
  headers?: HeadersInit;
  signal?: AbortSignal;
}

export type ApiHelperOptions = Omit<ApiRequestOptions, "method" | "body">;

export interface ApiUploadOptions extends ApiHelperOptions {
  method?: "POST" | "PUT" | "PATCH";
}

interface ParsedErrorBody {
  message?: string;
  code?: string;
  fieldErrors?: Record<string, string>;
}

function buildApiUrl(path: string): string {
  if (path === API_BASE_URL || path.startsWith(`${API_BASE_URL}/`)) {
    return path;
  }
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseFieldErrors(value: unknown): Record<string, string> | undefined {
  if (!isRecord(value)) return undefined;

  const fieldErrors: Record<string, string> = {};
  let hasEntries = false;

  for (const [field, message] of Object.entries(value)) {
    if (typeof message === "string" && message.trim().length > 0) {
      fieldErrors[field] = message;
      hasEntries = true;
    }
  }

  return hasEntries ? fieldErrors : undefined;
}

async function parseErrorBody(response: Response): Promise<ParsedErrorBody> {
  let rawText: string;
  try {
    rawText = await response.text();
  } catch {
    return {};
  }

  if (!rawText.trim()) {
    return {};
  }

  try {
    const parsed: unknown = JSON.parse(rawText);
    if (!isRecord(parsed)) {
      return {};
    }

    const message =
      typeof parsed.error === "string" && parsed.error.trim().length > 0
        ? parsed.error
        : typeof parsed.message === "string" && parsed.message.trim().length > 0
          ? parsed.message
          : undefined;
    const code =
      typeof parsed.code === "string" && parsed.code.trim().length > 0 ? parsed.code : undefined;
    const fieldErrors = parseFieldErrors(parsed.fieldErrors);

    return { message, code, fieldErrors };
  } catch {
    // Guard non-JSON error responses (e.g., Caddy 502 plain-text/HTML page while backend restarts).
    return {};
  }
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { method = "GET", body, signal } = options;
  const headers = new Headers(options.headers);

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  let requestBody: BodyInit | undefined;
  if (body instanceof FormData) {
    // Never set Content-Type for FormData; the browser adds the multipart boundary automatically.
    requestBody = body;
  } else if (body !== undefined) {
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    requestBody = JSON.stringify(body);
  }

  const response = await fetch(buildApiUrl(path), {
    method,
    headers,
    body: requestBody,
    credentials: "include",
    signal,
  });

  if (!response.ok) {
    const parsedError = await parseErrorBody(response);
    const fallbackMessage =
      response.statusText.trim() || `Request failed with status ${response.status}`;

    throw new ApiError(response.status, parsedError.message ?? fallbackMessage, {
      code: parsedError.code,
      fieldErrors: parsedError.fieldErrors,
    });
  }

  if (response.status === 204 || response.status === 205) {
    return undefined as T;
  }

  const rawText = await response.text();
  if (!rawText.trim()) {
    return undefined as T;
  }

  try {
    return JSON.parse(rawText) as T;
  } catch {
    throw new ApiError(response.status, "Invalid JSON response from server", {
      code: "INVALID_JSON",
    });
  }
}

export function apiGet<T>(path: string, options?: ApiHelperOptions): Promise<T> {
  return apiRequest<T>(path, { ...options, method: "GET" });
}

export function apiPost<T>(path: string, body?: unknown, options?: ApiHelperOptions): Promise<T> {
  return apiRequest<T>(path, { ...options, method: "POST", body });
}

export function apiPatch<T>(path: string, body?: unknown, options?: ApiHelperOptions): Promise<T> {
  return apiRequest<T>(path, { ...options, method: "PATCH", body });
}

export function apiDelete<T = void>(path: string, options?: ApiHelperOptions): Promise<T> {
  return apiRequest<T>(path, { ...options, method: "DELETE" });
}

export function apiUpload<T>(
  path: string,
  formData: FormData,
  options: ApiUploadOptions = {},
): Promise<T> {
  const { method = "POST", ...rest } = options;
  return apiRequest<T>(path, { ...rest, method, body: formData });
}
