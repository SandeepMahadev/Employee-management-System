const path = require("path");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const connectDB = require("./src/config/db");
const employeeRoutes = require("./src/routes/employeeRoutes");

const app = express();

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

connectDB();

app.use("/api/employees", employeeRoutes);

const publicDir = path.join(__dirname);
app.use(express.static(publicDir));

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

