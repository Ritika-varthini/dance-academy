const User = require("../models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");

// ================= REGISTER =================

const createUser = asyncHandler(async (req, res) => {
  const {
    username,
    email,
    mobile,
    password,
    confirmpassword,
  } = req.body;

  // Validate fields
  if (
    !username ||
    !email ||
    !mobile ||
    !password ||
    !confirmpassword
  ) {
    throw new ApiError(400, "All fields are required");
  }

  // Check password match
  if (password !== confirmpassword) {
    throw new ApiError(400, "Passwords do not match");
  }

  // Check existing user
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new ApiError(409, "User already exists");
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create user
  const user = await User.create({
    username,
    email,
    mobile,
    password: hashedPassword,
    role: "student",
  });

  res.status(201).json({
    success: true,
    message: "Registration Successful",
    user: {
      _id: user._id,
      username: user.username,
      email: user.email,
      mobile: user.mobile,
      role: user.role,
    },
  });
});

// ================= LOGIN =================

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(400, "Email and Password are required");
  }

  // Find user
  const user = await User.findOne({ email });

  if (!user) {
    throw new ApiError(401, "Invalid Email or Password");
  }

  // Compare password
  const match = await bcrypt.compare(password, user.password);

  if (!match) {
    throw new ApiError(401, "Invalid Email or Password");
  }

  // Generate JWT Token
  const token = jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );

  // Success Response
  res.status(200).json({
    success: true,
    message: "Login Successful",
    token,
    user: {
      _id: user._id,
      username: user.username,
      email: user.email,
      mobile: user.mobile,
      role: user.role,
    },
  });
});

module.exports = {
  createUser,
  loginUser,
};
