const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess, sendError } = require("../utils/response");
const { findMissingFields } = require("../utils/validate");

// Static Admin Credentials
const ADMIN_EMAIL = "admin@danceacademy.com";
const ADMIN_PASSWORD = "admin123";

const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const missing = findMissingFields(req.body, ["email", "password"]);

  if (missing.length) {
    return sendError(res, 400, "Email and Password are required");
  }

  if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
    return sendError(res, 401, "Invalid Admin Credentials");
  }

  return sendSuccess(res, 200, {
    message: "Admin Login Successful",
    admin: {
      name: "Administrator",
      email: ADMIN_EMAIL,
    },
  });
});

module.exports = {
  adminLogin,
};
