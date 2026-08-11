const express = require("express");
const router = express.Router();

const { createUser, loginUser } = require("../controllers/UserController");

const authMiddleware = require("../middleware/authMiddleware");
const { sendSuccess } = require("../utils/response");

// Public Routes
router.post("/register", createUser);
router.post("/login", loginUser);

// Protected Route
router.get("/profile", authMiddleware, (req, res) =>
  sendSuccess(res, 200, {
    message: "Protected Route Accessed Successfully",
    user: req.user,
  })
);

module.exports = router;
