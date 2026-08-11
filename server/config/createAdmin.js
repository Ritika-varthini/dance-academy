const User = require("../models/user");
const bcrypt = require("bcryptjs");

const createDefaultAdmin = async () => {
  try {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      console.log(
        "Skipping default admin creation: ADMIN_EMAIL and ADMIN_PASSWORD are not set"
      );
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    const adminExists = await User.findOne({ email: normalizedEmail });

    if (adminExists) {
      console.log("Admin already exists");
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await User.create({
      username: process.env.ADMIN_USERNAME || "Administrator",
      email: normalizedEmail,
      mobile: process.env.ADMIN_MOBILE || "9999999999",
      password: hashedPassword,
      role: "admin",
    });

    console.log("Default Admin Created");
  } catch (err) {
    console.error("createDefaultAdmin failed:", err);
  }
};

module.exports = createDefaultAdmin;
