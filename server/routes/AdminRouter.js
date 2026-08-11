const express = require("express");
const router = express.Router();

const adminOnly = require("../middleware/adminOnly");
const { sendSuccess } = require("../utils/response");

// Admin Dashboard API
router.get("/dashboard", adminOnly, (req, res) =>
  sendSuccess(res, 200, {
    message: "Welcome Admin Dashboard",
    admin: req.user,
  })
);

module.exports = router;
