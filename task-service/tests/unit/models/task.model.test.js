import mongoose from "mongoose";
import Task from "../../../models/Task.js";

describe("Task Model Unit Tests", () => {
  beforeAll(async () => {
    const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/test-taskdb";
    await mongoose.connect(mongoUri);
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  afterEach(async () => {
    await Task.deleteMany({});
  });

  describe("Task Schema Validation", () => {
    test("should create a valid task with required fields", async () => {
      const taskData = {
        title: "Test Task",
        description: "This is a test task",
        assigneeUserId: "user123",
      };

      const task = await Task.create(taskData);

      expect(task._id).toBeDefined();
      expect(task.title).toBe(taskData.title);
      expect(task.description).toBe(taskData.description);
      expect(task.assigneeUserId).toBe(taskData.assigneeUserId);
      expect(task.status).toBe("todo");
      expect(task.createdAt).toBeDefined();
      expect(task.updatedAt).toBeDefined();
    });

    test("should fail to create task without required title", async () => {
      const taskData = {
        description: "Task without title",
        assigneeUserId: "user123",
      };

      await expect(Task.create(taskData)).rejects.toThrow();
    });

    test("should fail to create task without required assigneeUserId", async () => {
      const taskData = {
        title: "Task without assignee",
        description: "Test description",
      };

      await expect(Task.create(taskData)).rejects.toThrow();
    });

    test("should create task with default status 'todo'", async () => {
      const taskData = {
        title: "New Task",
        assigneeUserId: "user123",
      };

      const task = await Task.create(taskData);

      expect(task.status).toBe("todo");
    });

    test("should accept valid status values", async () => {
      const statuses = ["todo", "in-progress", "done"];

      for (const status of statuses) {
        const task = await Task.create({
          title: `Task ${status}`,
          assigneeUserId: "user123",
          status,
        });

        expect(task.status).toBe(status);
      }
    });

    test("should reject invalid status values", async () => {
      const taskData = {
        title: "Invalid Status Task",
        assigneeUserId: "user123",
        status: "invalid-status",
      };

      await expect(Task.create(taskData)).rejects.toThrow();
    });
  });

  describe("Task Model Operations", () => {
    test("should find task by assigneeUserId", async () => {
      const userId = "user123";
      await Task.create({
        title: "User Task 1",
        assigneeUserId: userId,
      });
      await Task.create({
        title: "User Task 2",
        assigneeUserId: userId,
      });

      const tasks = await Task.find({ assigneeUserId: userId });

      expect(tasks).toHaveLength(2);
      expect(tasks[0].assigneeUserId).toBe(userId);
    });

    test("should update task status", async () => {
      const task = await Task.create({
        title: "Update Test",
        assigneeUserId: "user123",
        status: "todo",
      });

      task.status = "in-progress";
      await task.save();

      const updatedTask = await Task.findById(task._id);
      expect(updatedTask.status).toBe("in-progress");
    });

    test("should delete task", async () => {
      const task = await Task.create({
        title: "Delete Test",
        assigneeUserId: "user123",
      });

      await Task.findByIdAndDelete(task._id);
      const deletedTask = await Task.findById(task._id);

      expect(deletedTask).toBeNull();
    });
  });
});
