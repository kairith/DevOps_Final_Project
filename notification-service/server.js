import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import notifRoutes from "./routes/notification.routes.js";

dotenv.config();

const app = express();
app.use(express.json());
app.use("/notifications", notifRoutes);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Notification DB connected");
    app.listen(process.env.PORT, () =>
      console.log(`Notification Service running on port ${process.env.PORT}`),
    );
  })
  .catch((err) => console.error(err));
