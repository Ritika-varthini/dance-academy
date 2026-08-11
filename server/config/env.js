const REQUIRED_VARS = ["MONGO_URI", "JWT_SECRET", "ADMIN_PASSWORD"];

// Fails fast at startup instead of surfacing as opaque 500s on the first request
// that needs a missing variable.
const validateEnv = () => {
  const missing = REQUIRED_VARS.filter((name) => !process.env[name]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`
    );
  }
};

module.exports = validateEnv;
