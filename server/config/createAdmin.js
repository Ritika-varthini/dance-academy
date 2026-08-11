const User = require("../models/user");
const { hashPassword } = require("../utils/password");

const DEFAULT_ADMIN = {
  username: "Administrator",
  email: "admin@danceacademy.com",
  mobile: "9999999999",
  password: "admin123",
};

const createDefaultAdmin = async () => {
  try {
    const adminExists = await User.findOne({ email: DEFAULT_ADMIN.email });

    if (adminExists) {
      console.log("Admin already exists");
      return;
    }

    await User.create({
      ...DEFAULT_ADMIN,
      password: await hashPassword(DEFAULT_ADMIN.password),
      role: "admin",
    });

    console.log("Default Admin Created");
  } catch (err) {
    console.log(err);
  }
};

module.exports = createDefaultAdmin;
