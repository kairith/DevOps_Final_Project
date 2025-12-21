import request from "supertest";
import express from "express";
import mongoose from "mongoose";
import notificationRoutes from "../../../routes/notification.routes.js";
import Notification from "../../../models/Notification.js";

const app = express();
app.use(express.json());
app.use("/notifications", notificationRoutes);

describe("Notification Routes Unit Tests", () => {
  beforeAll(async () => {
    const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/test-notifdb";
    await mongoose.connect(mongoUri);
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  afterEach(async () => {
    await Notification.deleteMany({});
  });

  describe("POST /notifications/task-created - Create Task Notification", () => {
    test("should create a task created notification successfully", async () => {
      const notificationData = {
        userId: "user123",
        title: "New Project Task",
      };

      const response = await request(app)
        .post("/notifications/task-created")
        .send(notificationData)
        .expect(201);

      expect(response.body).toHaveProperty("_id");
      expect(response.body.userId).toBe(notificationData.userId);
      expect(response.body.type).toBe("TASK_CREATED");
      expect(response.body.title).toBe("New Task Assigned");
      expect(response.body.message).toContain(notificationData.title);
      expect(response.body.read).toBe(false);
    });

    test("should include task title in notification message", async () => {
      const taskTitle = "Implement Authentication";
      const notificationData = {
        userId: "user456",
        title: taskTitle,
      };

      const response = await request(app)
        .post("/notifications/task-created")
        .send(notificationData)
        .expect(201);

      expect(response.body.message).toBe(
        `You have been assigned a new task: ${taskTitle}`
      );
    });

    test("should return 400 when userId is missing", async () => {
      const notificationData = {
        title: "Task without userId",
      };

      const response = await request(app)
        .post("/notifications/task-created")
        .send(notificationData)
        .expect(400);

      expect(response.body).toHaveProperty("error");
    });

    test("should return 400 when title is missing", async () => {
      const notificationData = {
        userId: "user123",
      };

      const response = await request(app)
        .post("/notifications/task-created")
        .send(notificationData)
        .expect(400);

      expect(response.body).toHaveProperty("error");
    });
  });

  describe("GET /notifications/user/:userId - Get User Notifications", () => {
    test("should retrieve all notifications for a user", async () => {
      const userId = "user123";

      await Notification.create({
        userId,
        type: "TASK_CREATED",
        title: "Task 1",
        message: "Message 1",
      });

      await Notification.create({
        userId,
        type: "TASK_UPDATED",
        title: "Task 2",
        message: "Message 2",
      });

      const response = await request(app)
        .get(`/notifications/user/${userId}`)
        .expect(200);

      expect(response.body).toHaveLength(2);
      expect(response.body[0].userId).toBe(userId);
      expect(response.body[1].userId).toBe(userId);
    });

    test("should return empty array when user has no notifications", async () => {
      const response = await request(app)
        .get("/notifications/user/user-with-no-notifications")
        .expect(200);

      expect(response.body).toEqual([]);
    });

    test("should only return notifications for specified user", async () => {
      await Notification.create({
        userId: "user123",
        type: "INFO",
        title: "User 123 Notification",
        message: "Message for user 123",
      });

      await Notification.create({
        userId: "user456",
        type: "INFO",
        title: "User 456 Notification",
        message: "Message for user 456",
      });

      const response = await request(app)
        .get("/notifications/user/user123")
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].userId).toBe("user123");
    });

    test("should include all notification fields", async () => {
      const userId = "user123";

      await Notification.create({
        userId,
        type: "TASK_CREATED",
        title: "Test Notification",
        message: "Test message",
        read: false,
      });

      const response = await request(app)
        .get(`/notifications/user/${userId}`)
        .expect(200);

      expect(response.body[0]).toHaveProperty("_id");
      expect(response.body[0]).toHaveProperty("userId");
      expect(response.body[0]).toHaveProperty("type");
      expect(response.body[0]).toHaveProperty("title");
      expect(response.body[0]).toHaveProperty("message");
      expect(response.body[0]).toHaveProperty("read");
      expect(response.body[0]).toHaveProperty("createdAt");
      expect(response.body[0]).toHaveProperty("updatedAt");
    });
  });
});
