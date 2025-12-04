import express from "express";
import User from "../models/User.js";

const router = express.Router();

/**
 * POST /users
 * Register new user
 * Body: { "name": "Kairith", "email": "kairith@example.com" }
 */
router.post("/", async (req, res) => {
  try {
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: "name and email are required" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const user = await User.create({ name, email });
    res.status(201).json(user);
  } catch (err) {
    console.error("Create user error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * GET /users/:id
 * Get user detail by MongoDB _id
 */
router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) return res.status(404).json({ error: "User not found" });

    res.json(user);
  } catch (err) {
    console.error("Get user error:", err);
    res.status(400).json({ error: "Invalid user id" });
  }
});

export default router;
