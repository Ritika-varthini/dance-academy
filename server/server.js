const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const createDefaultAdmin = require("./config/createAdmin");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/users", require("./routes/UserRouter"));
app.use("/api/admin", require("./routes/AdminRouter"));
app.use("/api/students", require("./routes/StudentRouter"));

// MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("Connected to MongoDB Atlas");

    await createDefaultAdmin();

    app.listen(process.env.PORT || 5000, () => {
      console.log(`Server running on ${process.env.PORT || 5000}`);
    });
  })
  .catch((err) => console.log(err));