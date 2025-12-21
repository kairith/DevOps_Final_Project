import mongoose from "mongoose";
import Subtask from "../../../models/Subtask.js";
import Task from "../../../models/Task.js";

describe("Subtask Model Unit Tests", () => {
  let testTask;

  beforeAll(async () => {
    const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/test-taskdb";
    await mongoose.connect(mongoUri);
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    testTask = await Task.create({
      title: "Parent Task",
      assigneeUserId: "user123",
    });
  });

  afterEach(async () => {
    await Subtask.deleteMany({});
    await Task.deleteMany({});
  });

  describe("Subtask Schema Validation", () => {
    test("should create a valid subtask with required fields", async () => {
      const subtaskData = {
        taskId: testTask._id,
        title: "Test Subtask",
      };

      const subtask = await Subtask.create(subtaskData);

      expect(subtask._id).toBeDefined();
      expect(subtask.taskId.toString()).toBe(testTask._id.toString());
      expect(subtask.title).toBe(subtaskData.title);
      expect(subtask.status).toBe("todo");
      expect(subtask.createdAt).toBeDefined();
      expect(subtask.updatedAt).toBeDefined();
    });

    test("should fail to create subtask without required taskId", async () => {
      const subtaskData = {
        title: "Subtask without taskId",
      };

      await expect(Subtask.create(subtaskData)).rejects.toThrow();
    });

    test("should fail to create subtask without required title", async () => {
      const subtaskData = {
        taskId: testTask._id,
      };

      await expect(Subtask.create(subtaskData)).rejects.toThrow();
    });

    test("should create subtask with default status 'todo'", async () => {
      const subtask = await Subtask.create({
        taskId: testTask._id,
        title: "New Subtask",
      });

      expect(subtask.status).toBe("todo");
    });

    test("should accept valid status values", async () => {
      const statuses = ["todo", "in-progress", "done"];

      for (const status of statuses) {
        const subtask = await Subtask.create({
          taskId: testTask._id,
          title: `Subtask ${status}`,
          status,
        });

        expect(subtask.status).toBe(status);
      }
    });

    test("should reject invalid status values", async () => {
      const subtaskData = {
        taskId: testTask._id,
        title: "Invalid Status Subtask",
        status: "invalid-status",
      };

      await expect(Subtask.create(subtaskData)).rejects.toThrow();
    });
  });

  describe("Subtask Model Operations", () => {
    test("should find subtasks by taskId", async () => {
      await Subtask.create({
        taskId: testTask._id,
        title: "Subtask 1",
      });
      await Subtask.create({
        taskId: testTask._id,
        title: "Subtask 2",
      });

      const subtasks = await Subtask.find({ taskId: testTask._id });

      expect(subtasks).toHaveLength(2);
      expect(subtasks[0].taskId.toString()).toBe(testTask._id.toString());
    });

    test("should populate task reference", async () => {
      const subtask = await Subtask.create({
        taskId: testTask._id,
        title: "Populate Test",
      });

      const populatedSubtask = await Subtask.findById(subtask._id).populate("taskId");

      expect(populatedSubtask.taskId.title).toBe("Parent Task");
      expect(populatedSubtask.taskId.assigneeUserId).toBe("user123");
    });

    test("should update subtask status", async () => {
      const subtask = await Subtask.create({
        taskId: testTask._id,
        title: "Update Test",
        status: "todo",
      });

      subtask.status = "done";
      await subtask.save();

      const updatedSubtask = await Subtask.findById(subtask._id);
      expect(updatedSubtask.status).toBe("done");
    });

    test("should delete subtask", async () => {
      const subtask = await Subtask.create({
        taskId: testTask._id,
        title: "Delete Test",
      });

      await Subtask.findByIdAndDelete(subtask._id);
      const deletedSubtask = await Subtask.findById(subtask._id);

      expect(deletedSubtask).toBeNull();
    });
  });
});
