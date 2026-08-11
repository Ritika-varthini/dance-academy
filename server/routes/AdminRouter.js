const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const authLimiter = require("../middleware/rateLimiter");

const { adminLogin } = require("../controllers/AdminController");

router.post("/login", authLimiter, adminLogin);

// Admin Dashboard API
router.get(
  "/dashboard",
  authMiddleware,
  adminMiddleware,
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome Admin Dashboard",
      admin: req.user,
    });
  }
);

module.exports = router;
