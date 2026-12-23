// Machine-readable codes: the backend sends a code, the frontend translates it.
export type ErrorCode = "BAD_REQUEST" | "NOT_FOUND" | "INTERNAL_ERROR";

export interface ErrorResponse {
  error: { code: ErrorCode };
}
