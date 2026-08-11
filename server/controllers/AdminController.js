const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");

const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Check empty fields
  if (!email || !password) {
    throw new ApiError(400, "Email and Password are required");
  }

  const adminEmail = process.env.ADMIN_EMAIL || "admin@danceacademy.com";
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (email !== adminEmail || password !== adminPassword) {
    throw new ApiError(401, "Invalid Admin Credentials");
  }

  res.status(200).json({
    success: true,
    message: "Admin Login Successful",
    admin: {
      name: "Administrator",
      email: adminEmail,
    },
  });
});

module.exports = {
  adminLogin,
};
