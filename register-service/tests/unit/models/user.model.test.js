import mongoose from "mongoose";
import User from "../../../models/User.js";

describe("User Model Unit Tests", () => {
  beforeAll(async () => {
    const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/test-userdb";
    await mongoose.connect(mongoUri);
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  afterEach(async () => {
    await User.deleteMany({});
  });

  describe("User Schema Validation", () => {
    test("should create a valid user with name and email", async () => {
      const userData = {
        name: "John Doe",
        email: "john@example.com",
      };

      const user = await User.create(userData);

      expect(user._id).toBeDefined();
      expect(user.name).toBe(userData.name);
      expect(user.email).toBe(userData.email.toLowerCase());
      expect(user.createdAt).toBeDefined();
      expect(user.updatedAt).toBeDefined();
    });

    test("should fail to create user without required name", async () => {
      const userData = { email: "test@example.com" };

      await expect(User.create(userData)).rejects.toThrow();
    });

    test("should fail to create user without required email", async () => {
      const userData = { name: "John Doe" };

      await expect(User.create(userData)).rejects.toThrow();
    });

    test("should convert email to lowercase", async () => {
      const userData = {
        name: "Jane Doe",
        email: "JANE@EXAMPLE.COM",
      };

      const user = await User.create(userData);

      expect(user.email).toBe("jane@example.com");
    });

    test("should trim whitespace from name and email", async () => {
      const userData = {
        name: "  John Doe  ",
        email: "  john@example.com  ",
      };

      const user = await User.create(userData);

      expect(user.name).toBe("John Doe");
      expect(user.email).toBe("john@example.com");
    });

    test("should enforce unique email constraint", async () => {
      const userData = {
        name: "User One",
        email: "duplicate@example.com",
      };

      await User.create(userData);

      const duplicateUser = {
        name: "User Two",
        email: "duplicate@example.com",
      };

      await expect(User.create(duplicateUser)).rejects.toThrow();
    });
  });

  describe("User Model Methods", () => {
    test("should find user by email", async () => {
      const userData = {
        name: "Search User",
        email: "search@example.com",
      };

      await User.create(userData);
      const foundUser = await User.findOne({ email: userData.email });

      expect(foundUser).toBeDefined();
      expect(foundUser.name).toBe(userData.name);
    });

    test("should update user information", async () => {
      const user = await User.create({
        name: "Old Name",
        email: "update@example.com",
      });

      user.name = "New Name";
      await user.save();

      const updatedUser = await User.findById(user._id);
      expect(updatedUser.name).toBe("New Name");
    });

    test("should delete user", async () => {
      const user = await User.create({
        name: "Delete User",
        email: "delete@example.com",
      });

      await User.findByIdAndDelete(user._id);
      const deletedUser = await User.findById(user._id);

      expect(deletedUser).toBeNull();
    });
  });
});
