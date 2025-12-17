import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/database.js";
import { connectCloudinary } from "./utils/cloudinary.js";
import routes from "./routes/routes.js";
import tracerMiddleware from "./middlewares/apiTracker.js";

// Initialize express app
const app = express();
app.use(express.json());
dotenv.config();
app.use(express.urlencoded({ extended: true }));

const API_KEY = process.env.TRACER_API_KEY;

app.use(tracerMiddleware(API_KEY));

// Load environment variables
const PORT = process.env.PORT || 3000;

// Use routes
app.use("/api", routes);

//just for testing
app.get("/", (req, res) => {
  res.send("Hello World!");
});

connectDB(); // Connect to MongoDB

// connectDataBase();
connectCloudinary(); // Connect to Cloudinary

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
