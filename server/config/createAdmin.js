const User = require("../models/user");
const bcrypt = require("bcryptjs");

const createDefaultAdmin = async () => {
  try {
    const adminExists = await User.findOne({
      email: "admin@danceacademy.com",
    });

    if (adminExists) {
      console.log("✅ Admin already exists");
      return;
    }

    const password = "admin123";
console.log("Creating admin with password:", password);

const hashedPassword = await bcrypt.hash(password, 10);
console.log("Hash:", hashedPassword);

    await User.create({
      username: "Administrator",
      email: "admin@danceacademy.com",
      mobile: "9999999999",
      password: hashedPassword,
      role: "admin",
    });

    console.log("✅ Default Admin Created");
  } catch (err) {
    console.log(err);
  }
};

module.exports = createDefaultAdmin;