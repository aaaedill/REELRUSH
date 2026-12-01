const express = require("express");
const cors = require("cors");
require("dotenv").config();

// Import routes after loading environment variables
const movieRoutes = require("./routes/movieRoutes");
const tvRoutes = require("./routes/tvRoutes");

const app = express();

// Allowed frontend origins
const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

// Middleware
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an origin (Postman, server-to-server, etc.)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
  })
);

app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "REELRUSH API is running!",
  });
});

// Movie routes
app.use("/api/movies", movieRoutes);

// TV-series routes
app.use("/api/series", tvRoutes);

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`REELRUSH server running on port ${PORT}`);
});