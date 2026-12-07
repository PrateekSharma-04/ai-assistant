require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const config = require("./config/config");
const chatRoutes = require("./routes/chatRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// needed on Render to get the real user IP
app.set("trust proxy", 1);

// Middleware
if (config.appUrl) {
  app.use(
    cors({
      origin: config.appUrl,
      methods: ["GET", "POST"],
      allowedHeaders: ["Content-Type"],
    })
  );
}

app.use(express.json({ limit: "100kb" }));

// Serve frontend
app.use(express.static(path.join(__dirname, "../client")));

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// API Routes
app.use("/api/chat", chatRoutes);

// Frontend entry point
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../client/index.html"));
});

// Error middleware (MUST BE LAST)
app.use(errorHandler);

// Render provides the PORT through environment variables
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
  if (!config.apiKey) console.warn("Warning: OPENROUTER_API_KEY is not set");
});
