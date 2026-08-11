const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const createDefaultAdmin = require("./config/createAdmin");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/users", require("./routes/UserRouter"));
app.use("/api/admin", require("./routes/AdminRouter"));
app.use("/api/students", require("./routes/StudentRouter"));

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();

  await createDefaultAdmin();

  app.listen(PORT, () => {
    console.log(`Server running on ${PORT}`);
  });
};

start();
