import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import userRoutes from "./routes/user.routes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4001;
const MONGO_URI = process.env.MONGO_URI;

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use("/users", userRoutes);

// Simple health check
app.get("/", (req, res) => {
  res.json({ status: "register-service up" });
});

// DB + server start
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("✅ Register Service DB connected");
    app.listen(PORT, () => {
      console.log(`✅ Register Service running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ DB connection error:", err.message);
    process.exit(1);
  });
