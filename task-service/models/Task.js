import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    status: {
      type: String,
      enum: ["todo", "in-progress", "done"],
      default: "todo",
    },
    assigneeUserId: { type: String, required: true },
  },
  { timestamps: true },
);

export default mongoose.model("Task", taskSchema);
