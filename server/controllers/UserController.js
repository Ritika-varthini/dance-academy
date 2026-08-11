const User = require("../models/user");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess, sendError } = require("../utils/response");
const { findMissingFields } = require("../utils/validate");
const { hashPassword, comparePassword } = require("../utils/password");
const { signToken } = require("../utils/token");
const { publicUser } = require("../utils/user");

// ================= REGISTER =================

const createUser = asyncHandler(async (req, res) => {
  const { username, email, mobile, password, confirmpassword } = req.body;

  const missing = findMissingFields(req.body, [
    "username",
    "email",
    "mobile",
    "password",
    "confirmpassword",
  ]);

  if (missing.length) {
    return sendError(res, 400, "All fields are required");
  }

  if (password !== confirmpassword) {
    return sendError(res, 400, "Passwords do not match");
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    return sendError(res, 400, "User already exists");
  }

  const user = await User.create({
    username,
    email,
    mobile,
    password: await hashPassword(password),
    role: "student",
  });

  return sendSuccess(res, 201, {
    message: "Registration Successful",
    user: publicUser(user),
  });
});

// ================= LOGIN =================

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const missing = findMissingFields(req.body, ["email", "password"]);

  if (missing.length) {
    return sendError(res, 400, "Email and Password are required");
  }

  const user = await User.findOne({ email });

  if (!user || !(await comparePassword(password, user.password))) {
    return sendError(res, 401, "Invalid Email or Password");
  }

  return sendSuccess(res, 200, {
    message: "Login Successful",
    token: signToken(user),
    user: publicUser(user),
  });
});

module.exports = {
  createUser,
  loginUser,
};
