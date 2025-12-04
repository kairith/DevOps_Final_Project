import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // you can add passwordHash later if you want auth
    // passwordHash: { type: String }
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("User", userSchema);
