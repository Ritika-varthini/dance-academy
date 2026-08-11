const authMiddleware = require("./authMiddleware");
const adminMiddleware = require("./adminMiddleware");

// Middleware chain for routes that require an authenticated admin.
module.exports = [authMiddleware, adminMiddleware];
