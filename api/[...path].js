const app = require("../server/app");
const { connectDB } = require("../server/config/db");

module.exports = async (req, res) => {
  try {
    await connectDB();
    app(req, res);
  } catch (error) {
    console.error("Vercel API initialization failed:", error);
    if (!res.headersSent) {
      res.status(503).json({
        success: false,
        message: "API unavailable. Check the PostgreSQL database configuration.",
      });
    }
  }
};
