import express from "express";
import axios from "axios";
import Task from "../models/Task.js";
import Subtask from "../models/Subtask.js";

const router = express.Router();

const USER_SERVICE_URL =
  process.env.USER_SERVICE_URL || "http://localhost:4001";

router.post("/", async (req, res) => {
  try {
    const { assigneeUserId } = req.body;

    // Validate User Exists
    await axios.get(`${USER_SERVICE_URL}/users/${assigneeUserId}`);

    // Create Task
    const task = await Task.create(req.body);

    res.status(201).json(task);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Create Subtask
router.post("/:taskId/subtasks", async (req, res) => {
  try {
    const sub = await Subtask.create({
      taskId: req.params.taskId,
      ...req.body,
    });
    res.status(201).json(sub);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
