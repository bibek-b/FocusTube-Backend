
export type ApiErrorCode =
  | "INVALID_SEARCH"
  | "TOPIC_NOT_ALLOWED"
  | "DAILY_LIMIT_REACHED"
  | "NO_ELIGIBLE_VIDEO"
  | "NOT_FOUND"
  | "SERVER_ERROR";

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public code: ApiErrorCode,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}
