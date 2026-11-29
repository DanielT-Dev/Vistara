const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const cookieParser = require("cookie-parser");

const logger = require("./utils/logger");
const requestLogger = require("./middleware/requestLogger");
const connectDB = require("./db/connect");

const apiRoutes = require("./routes");

dotenv.config();

const app = express();

// -----------------------------------------------------------------------------
// Middleware
// -----------------------------------------------------------------------------

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
}));

app.use(express.json());
app.use(cookieParser());
app.use(requestLogger);

// -----------------------------------------------------------------------------
// Static images
// -----------------------------------------------------------------------------

app.use(
  "/paintings",
  express.static(
    path.join(__dirname, "../frontend/public/paintings")
  )
);

// -----------------------------------------------------------------------------
// API Routes (clean + scalable)
// -----------------------------------------------------------------------------

app.use("/api", apiRoutes);

// -----------------------------------------------------------------------------
// Static frontend (optional)
// -----------------------------------------------------------------------------

app.use(express.static(path.join(__dirname)));

// -----------------------------------------------------------------------------
// Global error handler
// -----------------------------------------------------------------------------

app.use((err, req, res, next) => {
  logger.error(err);

  res.status(500).json({
    message: "Internal Server Error",
  });
});

// -----------------------------------------------------------------------------
// Start server
// -----------------------------------------------------------------------------

connectDB()
  .then(() => {
    logger.info("Connected to MongoDB");

    app.listen(5000, () => {
      logger.info("Server running on http://localhost:5000");
    });
  })
  .catch((err) => {
    logger.error("Failed to connect to MongoDB");
    logger.error(err);
  });