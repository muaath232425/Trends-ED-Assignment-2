//  most need

const express = require("express");
const router = express.Router();

// controller
const {
  registerUser,
  loginUser,
  logoutUser,
  verifyUser,
  sendForgetPasswordemail,
  forgetPasswordPage,
  resetPassword
} = require("../controllers/authController");

// middleware import
const authMiddleware = require("../middleware/authMiddleware");

// add new

router.post("/register", registerUser);

router.post("/login", loginUser);

router.post("/logout", authMiddleware, logoutUser);

router.get("/verify", verifyUser);

router.post("/forget-password", sendForgetPasswordemail);

router.get("/reset-password", forgetPasswordPage);

router.post("/reset-password", resetPassword);





// export router
module.exports = router;
