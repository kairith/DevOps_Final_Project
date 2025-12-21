import request from "supertest";
import express from "express";
import mongoose from "mongoose";
import axios from "axios";
import taskRoutes from "../../../routes/task.routes.js";
import Task from "../../../models/Task.js";
import Subtask from "../../../models/Subtask.js";

// Mock axios
jest.mock("axios");

const app = express();
app.use(express.json());
app.use("/tasks", taskRoutes);

describe("Task Routes Unit Tests", () => {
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
    await Subtask.deleteMany({});
    jest.clearAllMocks();
  });

  describe("POST /tasks - Create Task", () => {
    test("should create a new task when user exists", async () => {
      const taskData = {
        title: "Test Task",
        description: "Test description",
        assigneeUserId: "user123",
      };

      // Mock successful user validation
      axios.get.mockResolvedValueOnce({
        data: { _id: "user123", name: "Test User", email: "test@example.com" },
      });

      const response = await request(app)
        .post("/tasks")
        .send(taskData)
        .expect(201);

      expect(response.body).toHaveProperty("_id");
      expect(response.body.title).toBe(taskData.title);
      expect(response.body.description).toBe(taskData.description);
      expect(response.body.assigneeUserId).toBe(taskData.assigneeUserId);
      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining("/users/user123")
      );
    });

    test("should return 400 when user validation fails", async () => {
      const taskData = {
        title: "Test Task",
        assigneeUserId: "invalid-user",
      };

      // Mock user validation failure
      axios.get.mockRejectedValueOnce(new Error("User not found"));

      const response = await request(app)
        .post("/tasks")
        .send(taskData)
        .expect(400);

      expect(response.body).toHaveProperty("error");
    });

    test("should create task with default status 'todo'", async () => {
      const taskData = {
        title: "Status Test",
        assigneeUserId: "user123",
      };

      axios.get.mockResolvedValueOnce({
        data: { _id: "user123", name: "Test User" },
      });

      const response = await request(app)
        .post("/tasks")
        .send(taskData)
        .expect(201);

      expect(response.body.status).toBe("todo");
    });
  });

  describe("POST /tasks/:taskId/subtasks - Create Subtask", () => {
    let testTask;

    beforeEach(async () => {
      testTask = await Task.create({
        title: "Parent Task",
        assigneeUserId: "user123",
      });
    });

    test("should create a new subtask for existing task", async () => {
      const subtaskData = {
        title: "Test Subtask",
      };

      const response = await request(app)
        .post(`/tasks/${testTask._id}/subtasks`)
        .send(subtaskData)
        .expect(201);

      expect(response.body).toHaveProperty("_id");
      expect(response.body.title).toBe(subtaskData.title);
      expect(response.body.taskId).toBe(testTask._id.toString());
      expect(response.body.status).toBe("todo");
    });

    test("should create subtask with custom status", async () => {
      const subtaskData = {
        title: "In Progress Subtask",
        status: "in-progress",
      };

      const response = await request(app)
        .post(`/tasks/${testTask._id}/subtasks`)
        .send(subtaskData)
        .expect(201);

      expect(response.body.status).toBe("in-progress");
    });

    test("should return 400 when subtask data is invalid", async () => {
      const subtaskData = {}; // Missing required title

      const response = await request(app)
        .post(`/tasks/${testTask._id}/subtasks`)
        .send(subtaskData)
        .expect(400);

      expect(response.body).toHaveProperty("error");
    });
  });
});
