const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const validateEnv = require("./config/env");
const createDefaultAdmin = require("./config/createAdmin");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/users", require("./routes/UserRouter"));
app.use("/api/admin", require("./routes/AdminRouter"));
app.use("/api/students", require("./routes/StudentRouter"));

app.use(notFoundHandler);
app.use(errorHandler);

const start = async () => {
  validateEnv();

  await connectDB();
  await createDefaultAdmin();

  const port = process.env.PORT || 5000;

  app.listen(port, () => {
    console.log(`Server running on ${port}`);
  });
};

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled promise rejection:", reason);
  process.exit(1);
});

process.on("uncaughtException", (err) => {
  console.error("Uncaught exception:", err);
  process.exit(1);
});

module.exports = app;
