const User = require("../models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const isNonEmptyString = (value) =>
  typeof value === "string" && value.trim().length > 0;

const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check empty fields
    if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
      return res.status(400).json({
        success: false,
        message: "Email and Password are required",
      });
    }

    const admin = await User.findOne({
      email: email.trim().toLowerCase(),
      role: "admin",
    });

    const match = admin
      ? await bcrypt.compare(password, admin.password)
      : false;

    if (!match) {
      return res.status(401).json({
        success: false,
        message: "Invalid Admin Credentials",
      });
    }

    const token = jwt.sign(
      {
        id: admin._id,
        role: admin.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    return res.status(200).json({
      success: true,
      message: "Admin Login Successful",
      token,
      admin: {
        _id: admin._id,
        name: admin.username,
        email: admin.email,
      },
    });

  } catch (error) {
    console.error("adminLogin failed:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

module.exports = {
  adminLogin,
};
