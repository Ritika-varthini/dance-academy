module.exports = {
  testEnvironment: "node",
  testMatch: ["**/tests/**/*.test.js"],
  collectCoverageFrom: [
    "controllers/**/*.js",
    "middleware/**/*.js",
    "models/**/*.js",
    "routes/**/*.js",
    "config/**/*.js",
  ],
  coveragePathIgnorePatterns: ["/node_modules/", "config/db.js"],
  clearMocks: true,
};
