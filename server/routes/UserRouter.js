const express = require("express");
const router = express.Router();

const {
  createUser,
  loginUser,
} = require("../controllers/UserController");

const verifyToken = require("../middleware/authMiddleware");

// Public Routes
router.post("/register", createUser);
router.post("/login", loginUser);

// Protected Route
router.get("/profile", verifyToken, (req, res) => {
  res.json({
    success: true,
    message: "Protected Route Accessed Successfully",
    user: req.user,
  });
});

module.exports = router;