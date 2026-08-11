const bcrypt = require("bcryptjs");
const User = require("../models/user");

const DEFAULT_ADMIN_EMAIL =
  process.env.ADMIN_EMAIL || "admin@danceacademy.com";

const createDefaultAdmin = async () => {
  const adminExists = await User.findOne({ email: DEFAULT_ADMIN_EMAIL });

  if (adminExists) {
    console.log("Admin already exists");
    return adminExists;
  }

  const password = process.env.ADMIN_PASSWORD;

  if (!password) {
    throw new Error(
      "ADMIN_PASSWORD must be set to create the default admin account"
    );
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const admin = await User.create({
    username: "Administrator",
    email: DEFAULT_ADMIN_EMAIL,
    mobile: process.env.ADMIN_MOBILE || "9999999999",
    password: hashedPassword,
    role: "admin",
  });

  console.log("Default Admin Created");

  return admin;
};

module.exports = createDefaultAdmin;
