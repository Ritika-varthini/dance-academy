const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      success: false,
      message: "Access Denied. No Token Provided.",
    });
  }

  const [scheme, token] = authHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({
      success: false,
      message: "Malformed Authorization Header. Expected 'Bearer <token>'.",
    });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    if (
      err.name === "JsonWebTokenError" ||
      err.name === "TokenExpiredError" ||
      err.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or Expired Token",
      });
    }

    // Anything else (e.g. missing signing secret) is a server fault, not a
    // rejected credential, so it must not be reported as a 401.
    return next(err);
  }

  next();
};

module.exports = authMiddleware;
