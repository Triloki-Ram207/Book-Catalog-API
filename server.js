import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/database.js";
import { connectCloudinary } from "./utils/cloudinary.js";
import routes from "./routes/routes.js";
import tracerMiddleware from "./middlewares/apiTracker.js";
import multer from "multer";
import rateLimit from "express-rate-limit";

dotenv.config(); // Load env first

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware
const API_KEY = process.env.TRACER_API_KEY;
app.use(tracerMiddleware(API_KEY));

// Rate limiter for login
const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: "Too many login attempts, please try again later."
});
app.use("/api/users/login", loginLimiter);

// File upload support
const upload = multer({ dest: "uploads/" });
app.post("/api/upload", upload.single("file"), (req, res) => {
  res.json({ file: req.file });
});

// Routes
app.use("/api", routes);

// Test route
app.get("/", (req, res) => res.send("Hello World!"));

// DB + Cloudinary
connectDB();
connectCloudinary();

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
