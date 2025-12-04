import express from "express";
import Notification from "../models/Notification.js";

const router = express.Router();

// Receive Task Created Event
router.post("/task-created", async (req, res) => {
  try {
    const { userId, title } = req.body;

    const notif = await Notification.create({
      userId,
      type: "TASK_CREATED",
      title: "New Task Assigned",
      message: `You have been assigned a new task: ${title}`,
    });

    res.status(201).json(notif);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get notifications for user
router.get("/user/:userId", async (req, res) => {
  const list = await Notification.find({ userId: req.params.userId });
  res.json(list);
});

export default router;
