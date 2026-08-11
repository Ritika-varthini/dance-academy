class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.expected = true;
    Error.captureStackTrace(this, ApiError);
  }
}

module.exports = ApiError;
