import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import taskRoutes from "./routes/task.routes.js";

dotenv.config();
const app = express();

app.use(express.json());
app.use("/tasks", taskRoutes);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Task Service DB connected");
    app.listen(process.env.PORT, () =>
      console.log(`Task Service running on port ${process.env.PORT}`),
    );
  })
  .catch((err) => console.error("DB error:", err));
