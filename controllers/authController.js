// import mongoose use db
const mongoose = require("mongoose");

// model import use collectio
const Auth = require("../models/auth");

// password bcryptjs
const bcrypt = require("bcryptjs");

// jwd api login
const jwt = require("jsonwebtoken");

// gmail
const nodemailer = require("nodemailer");

// Gmail
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "productroot1@gmail.com", // உங்க Gmail
    pass: "ikra twhx tmhn yyhe", // Gmail App Password (normal password வேலை செய்யாது)
  },
});

// mail send
async function sendMail(toEmail, subject, text) {
  try {
    let info = await transporter.sendMail({
      from: '"My App" <mmuaath30@gmail.com>',
      to: toEmail,
      subject: subject,
      text: text,
    });

    console.log(" Email sent: " + info.response);
  } catch (error) {
    console.error(" Error sending email:", error);
  }
}

// user register
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    //  Validate input
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    //  Check if email already exists
    const existingUser = await Auth.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    //  Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    //  Create user
    const newUser = new Auth({
      name,
      email,
      password: hashedPassword,
      verified: false, // default false
    });

    await newUser.save();

    //  Success response
    res.status(201).json({
      message: "User registered successfully",
      userId: newUser._id,
      userEmail: newUser.email,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// user login

// jwd JWT_SECRET
const JWT_SECRET = "rootmaster";
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    // Find user
    const user = await Auth.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Create JWT payload
    const payload = {
      userId: user._id,
      email: user.email,
    };

    // Generate token (1h expiry)
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "1h" });

    // Send token
    res.status(200).json({
      message: "Login successful",
      token,
      userId: user._id,
      email: user.email,
    });
  } catch (err) {
    console.error("Error in loginUser:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// logout user
exports.logoutUser = async (req, res) => {
  try {
    const user = req.user; // authMiddleware

    // Generate new token (1h expiry)
    const payload = {
      userId: user._id,
      email: user.email,
    };
    const newToken = jwt.sign(payload, JWT_SECRET, { expiresIn: "1s" });

    // Send new token to client
    res.status(200).json({
      message: "New token generated successfully.",
      token: newToken,
    });
  } catch (err) {
    console.error("Logout error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Verify function
exports.verifyUser = async (req, res) => {
  try {
    const { uid } = req.query;

    if (!uid) {
      return res.status(400).json({ message: "Invalid verification link" });
    }

    // User-check
    const user = await Auth.findById(uid);

    // User not found
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Already verified check
    if (user.verified === true) {
      return res.status(200).json({ message: "User already verified" });
    }

    // Update verification
    user.verified = true;

    // Save
    await user.save();

    // after verification
    return res.status(200).json({ message: "Account verified successfully" });
  } catch (error) {
    // Error
    console.error("Verification error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

//  Send Forget Password
exports.sendForgetPasswordemail = async (req, res) => {
  try {
    // Get email
    const { email } = req.body;

    // Validate
    if (!email) return res.status(400).json({ message: "Email required" });

    // Check if email exists
    const user = await Auth.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    // Create forget password link using UID
    const resetLink = `http://localhost:8085/auth/reset-password?uid=${user._id}`;

    // Send email
    await sendMail(
      user.email,
      "Reset Password",
      `Your account .\nClick here to reset password your account:\n${resetLink}`
    );

    return res
      .status(200)
      .json({ message: `Verification email sent to ${user.email}` });
  } catch (err) {
    console.error("Error in sendForgetPasswordIfNotVerified:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Forget password page
exports.forgetPasswordPage = async (req, res) => {
  try {
    const { uid } = req.query;

    if (!uid) {
      return res.status(400).send("Invalid link");
    }

    // UID user find
    const user = await Auth.findById(uid);
    if (!user) {
      return res.status(404).send("User not found");
    }

    // Render
    res.render("reset-password", { uid, email: user.email, name: user.name });
  } catch (err) {
    console.error("Forget password page error:", err);
    res.status(500).send("Internal server error");
  }
};

// Reset password POST
exports.resetPassword = async (req, res) => {
  try {
    const { uid, password } = req.body;

    console.log(uid, password);

    if (!uid || !password) {
      return res.status(400).send("Invalid request");
    }

    // UID user find
    const user = await Auth.findById(uid);
    if (!user) {
      return res.status(404).send("User not found");
    }

    // Password hash 
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Save new password
    user.password = hashedPassword;
    await user.save();

    res.send("Password reset successfully!");
  } catch (err) {
    console.error("Reset password error:", err.message);
    res.status(500).send("Internal server error");
  }
};
