const { sendError } = require("../utils/response");
const { verifyToken } = require("../utils/token");

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return sendError(res, 401, "Access Denied. No Token Provided.");
    }

    req.user = verifyToken(authHeader.split(" ")[1]);

    next();
  } catch (err) {
    return sendError(res, 401, "Invalid or Expired Token");
  }
};

module.exports = authMiddleware;
