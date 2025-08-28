const mongoose = require("mongoose");

// Define schema
const AuthSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      minlength: [3, "Name must be at least 3 characters"],
      trim: true,
      required: true,
    },
    email: {
      type: String,
      unique: true,
      required: true,
      match: [/^\S+@\S+\.\S+$/, "Invalid email format"],
    },
    password: {
      type: String,
      required: true,
      minlength: [6, "Password must be at least 6 characters"],
    },
    verified: {
      type: Boolean,
      default: false, // usually default should be false
    },
  },
  { timestamps: true }
);

// Create model
const Auth = mongoose.model("auth", AuthSchema);

// Export the model
module.exports = Auth;
