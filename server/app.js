const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const sosRoutes = require("./routes/sosRoutes");
const contactRoutes = require("./routes/contactRoutes");

const app = express();

app.use(
  cors({
    origin:
      process.env.CLIENT_URL ||
      process.env.VERCEL_PROJECT_PRODUCTION_URL &&
        `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` ||
      process.env.RENDER_EXTERNAL_URL ||
      "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/contacts", contactRoutes);
app.use("/api/sos", sosRoutes);

app.get("/api/health", (req, res) =>
  res.json({
    status: "OK",
    timestamp: new Date(),
    app: "SafeGuard Women Safety API",
  })
);

app.use("/api", (req, res) =>
  res.status(404).json({ success: false, message: "Route not found" })
);

module.exports = app;
