import mongoose from "mongoose";
import Notification from "../../../models/Notification.js";

describe("Notification Model Unit Tests", () => {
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

  describe("Notification Schema Validation", () => {
    test("should create a valid notification with required fields", async () => {
      const notificationData = {
        userId: "user123",
        type: "TASK_CREATED",
        title: "New Task Assigned",
        message: "You have been assigned a new task",
      };

      const notification = await Notification.create(notificationData);

      expect(notification._id).toBeDefined();
      expect(notification.userId).toBe(notificationData.userId);
      expect(notification.type).toBe(notificationData.type);
      expect(notification.title).toBe(notificationData.title);
      expect(notification.message).toBe(notificationData.message);
      expect(notification.read).toBe(false);
      expect(notification.createdAt).toBeDefined();
      expect(notification.updatedAt).toBeDefined();
    });

    test("should fail to create notification without required userId", async () => {
      const notificationData = {
        type: "TASK_CREATED",
        title: "Test Notification",
        message: "Test message",
      };

      await expect(Notification.create(notificationData)).rejects.toThrow();
    });

    test("should create notification with default read status false", async () => {
      const notification = await Notification.create({
        userId: "user123",
        type: "INFO",
        title: "Test",
        message: "Test message",
      });

      expect(notification.read).toBe(false);
    });

    test("should allow creating notification with read status true", async () => {
      const notification = await Notification.create({
        userId: "user123",
        type: "INFO",
        title: "Test",
        message: "Test message",
        read: true,
      });

      expect(notification.read).toBe(true);
    });

    test("should accept different notification types", async () => {
      const types = ["TASK_CREATED", "TASK_UPDATED", "TASK_DELETED", "INFO"];

      for (const type of types) {
        const notification = await Notification.create({
          userId: "user123",
          type,
          title: `${type} Notification`,
          message: "Test message",
        });

        expect(notification.type).toBe(type);
      }
    });
  });

  describe("Notification Model Operations", () => {
    test("should find notifications by userId", async () => {
      const userId = "user123";

      await Notification.create({
        userId,
        type: "TASK_CREATED",
        title: "Notification 1",
        message: "Message 1",
      });

      await Notification.create({
        userId,
        type: "TASK_UPDATED",
        title: "Notification 2",
        message: "Message 2",
      });

      const notifications = await Notification.find({ userId });

      expect(notifications).toHaveLength(2);
      expect(notifications[0].userId).toBe(userId);
    });

    test("should find unread notifications", async () => {
      await Notification.create({
        userId: "user123",
        type: "INFO",
        title: "Unread 1",
        message: "Message 1",
        read: false,
      });

      await Notification.create({
        userId: "user123",
        type: "INFO",
        title: "Read",
        message: "Message 2",
        read: true,
      });

      const unreadNotifications = await Notification.find({
        userId: "user123",
        read: false,
      });

      expect(unreadNotifications).toHaveLength(1);
      expect(unreadNotifications[0].read).toBe(false);
    });

    test("should update notification read status", async () => {
      const notification = await Notification.create({
        userId: "user123",
        type: "INFO",
        title: "Test",
        message: "Test message",
        read: false,
      });

      notification.read = true;
      await notification.save();

      const updatedNotification = await Notification.findById(notification._id);
      expect(updatedNotification.read).toBe(true);
    });

    test("should delete notification", async () => {
      const notification = await Notification.create({
        userId: "user123",
        type: "INFO",
        title: "Delete Test",
        message: "Test message",
      });

      await Notification.findByIdAndDelete(notification._id);
      const deletedNotification = await Notification.findById(notification._id);

      expect(deletedNotification).toBeNull();
    });

    test("should sort notifications by creation date", async () => {
      await Notification.create({
        userId: "user123",
        type: "INFO",
        title: "First",
        message: "First message",
      });

      // Small delay to ensure different timestamps
      await new Promise((resolve) => setTimeout(resolve, 10));

      await Notification.create({
        userId: "user123",
        type: "INFO",
        title: "Second",
        message: "Second message",
      });

      const notifications = await Notification.find({ userId: "user123" }).sort({
        createdAt: -1,
      });

      expect(notifications[0].title).toBe("Second");
      expect(notifications[1].title).toBe("First");
    });
  });
});
