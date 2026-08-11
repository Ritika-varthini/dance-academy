const { sendError } = require("./response");

// Wraps an async route handler so rejected promises become a 500 response
// instead of an unhandled rejection.
const asyncHandler = (handler) => async (req, res, next) => {
  try {
    await handler(req, res, next);
  } catch (err) {
    sendError(res, err.status || 500, err.message);
  }
};

module.exports = asyncHandler;
