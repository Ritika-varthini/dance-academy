const { sendError } = require("../utils/response");

const adminMiddleware = (req, res, next) => {
  if (req.user.role !== "admin") {
    return sendError(res, 403, "Admin Access Only");
  }

  next();
};

module.exports = adminMiddleware;
