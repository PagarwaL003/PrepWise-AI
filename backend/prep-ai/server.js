require("dotenv").config({ quiet: true });

const express = require("express");
const cors = require("cors");
const path = require("path");
const { connectDB } = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const sessionRoutes = require("./routes/sessionRoutes");
const questionRoutes = require("./routes/questionRoutes");
const { protect } = require("./middlewares/authMiddleware");
const {
  generateInterviewQuestions,
  generateConceptExplanation,
} = require("./controllers/aiController");

const app = express();

// Allowed frontend origins: deployed site, local dev, plus any comma-separated
// values in FRONTEND_URL (trailing slashes are ignored).
const allowedOrigins = new Set(
  [
    "https://prepwise-a.vercel.app",
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:3000",
    ...(process.env.FRONTEND_URL || "").split(","),
  ]
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean)
);

// middleware to handle cors
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser requests (no Origin header) and whitelisted origins.
      if (!origin || allowedOrigins.has(origin)) return callback(null, true);
      return callback(null, false);
    },
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  })
);

// middlewares to handle json (larger limit so base64 profile images fit)
app.use(express.json({ limit: "5mb" }));

app.get("/", (req, res) => {
  res.send("PrepWise API is live!");
});

// Ensure the database is connected before handling any API request.
// On serverless this reuses the cached connection on warm invocations.
app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database connection failed",
      error: error.message,
    });
  }
});

app.get("/api/health", (req, res) => {
  res.json({ success: true, db: "connected" });
});

// routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/sessions", sessionRoutes);
app.use("/api/v1/questions", questionRoutes);
app.use("/api/v1/ai/generate-questions", protect, generateInterviewQuestions);
app.use("/api/v1/ai/generate-explanation", protect, generateConceptExplanation);

// serve uploads folder (legacy local uploads only)
app.use("/uploads", express.static(path.join(__dirname, "uploads"), {}));

// Run a normal HTTP server locally; on Vercel the exported app is the handler.
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log("✅ Server is running on port " + PORT);
  });
}

module.exports = app;
