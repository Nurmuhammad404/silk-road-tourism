/** Application-level error with a machine-readable code (used for user messages). */
export class AppError extends Error {
  constructor(message, { code = 'generic', status = null, details = null, cause = null } = {}) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = status;
    this.details = details;
    this.cause = cause;
  }
}
