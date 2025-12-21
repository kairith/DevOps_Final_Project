import request from "supertest";
import express from "express";
import mongoose from "mongoose";
import userRoutes from "../../../routes/user.routes.js";
import User from "../../../models/User.js";

const app = express();
app.use(express.json());
app.use("/users", userRoutes);

describe("User Routes Unit Tests", () => {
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

  describe("POST /users - Create User", () => {
    test("should create a new user successfully", async () => {
      const userData = {
        name: "Test User",
        email: "test@example.com",
      };

      const response = await request(app)
        .post("/users")
        .send(userData)
        .expect(201);

      expect(response.body).toHaveProperty("_id");
      expect(response.body.name).toBe(userData.name);
      expect(response.body.email).toBe(userData.email);
      expect(response.body).toHaveProperty("createdAt");
    });

    test("should return 400 when name is missing", async () => {
      const userData = { email: "test@example.com" };

      const response = await request(app)
        .post("/users")
        .send(userData)
        .expect(400);

      expect(response.body).toHaveProperty("error");
      expect(response.body.error).toBe("name and email are required");
    });

    test("should return 400 when email is missing", async () => {
      const userData = { name: "Test User" };

      const response = await request(app)
        .post("/users")
        .send(userData)
        .expect(400);

      expect(response.body).toHaveProperty("error");
      expect(response.body.error).toBe("name and email are required");
    });

    test("should return 409 when email already exists", async () => {
      const userData = {
        name: "First User",
        email: "duplicate@example.com",
      };

      await User.create(userData);

      const duplicateUser = {
        name: "Second User",
        email: "duplicate@example.com",
      };

      const response = await request(app)
        .post("/users")
        .send(duplicateUser)
        .expect(409);

      expect(response.body.error).toBe("Email already registered");
    });
  });

  describe("GET /users/:id - Get User by ID", () => {
    test("should retrieve user by valid ID", async () => {
      const user = await User.create({
        name: "Get User",
        email: "get@example.com",
      });

      const response = await request(app)
        .get(`/users/${user._id}`)
        .expect(200);

      expect(response.body._id).toBe(user._id.toString());
      expect(response.body.name).toBe(user.name);
      expect(response.body.email).toBe(user.email);
    });

    test("should return 404 when user not found", async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .get(`/users/${fakeId}`)
        .expect(404);

      expect(response.body.error).toBe("User not found");
    });

    test("should return 400 for invalid user ID format", async () => {
      const response = await request(app)
        .get("/users/invalid-id")
        .expect(400);

      expect(response.body.error).toBe("Invalid user id");
    });
  });
});
