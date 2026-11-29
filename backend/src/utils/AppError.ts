/**
 * Operational error: an EXPECTED failure with a message written for the client.
 *
 * The distinction that matters in production:
 *   AppError        -> expected (bad input, denied origin, rate limited). Safe to describe.
 *   anything else   -> a bug. Its message and stack must NEVER reach the client.
 *
 * The central error handler uses `instanceof AppError` to tell them apart.
 * Throw this for anything a caller caused. Let real bugs surface as raw errors
 * so they are logged with a stack and reported as a generic 500.
 */
export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
    /** Per-field detail map. Populated only by 422 validation failures. */
    public readonly details?: Record<string, string>,
  ) {
    super(message);
    this.name = 'AppError';
    // Drop the constructor frame so stacks point at the throw site, not at this class.
    Error.captureStackTrace?.(this, AppError);
  }
}
