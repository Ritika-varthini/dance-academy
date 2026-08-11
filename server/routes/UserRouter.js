const express = require("express");
const router = express.Router();

const {
  createUser,
  loginUser,
} = require("../controllers/UserController");

const verifyToken = require("../middleware/authMiddleware");
const authLimiter = require("../middleware/rateLimiter");

// Public Routes
router.post("/register", authLimiter, createUser);
router.post("/login", authLimiter, loginUser);

// Protected Route
router.get("/profile", verifyToken, (req, res) => {
  res.json({
    success: true,
    message: "Protected Route Accessed Successfully",
    user: req.user,
  });
});

module.exports = router;
