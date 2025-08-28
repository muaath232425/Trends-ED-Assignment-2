const jwt = require("jsonwebtoken");
const Auth = require("../models/auth");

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

// JWT_SECRET
const JWT_SECRET = "rootmaster";

const authMiddleware = async (req, res, next) => {
  try {
    // Token header-get
    const token = req.headers.authorization?.split(" ")[1];
    if (!token)
      return res
        .status(401)
        .json({ message: "No token provided please login" });

    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);

    // Token validation user find via id
    const user = await Auth.findById(decoded.userId).select("-password"); // password remove
    // not found

    if (!user) return res.status(404).json({ message: "User not found" });

    // user found
    req.user = user;

    // user status

    let userstatus = user.verified;
    let useremail = user.email;

    if (userstatus === false) {
      const verificationLink = "http://localhost:8085/auth/verify?uid=" + user._id;
      const message = `Please verify your account.\nClick this link: ${verificationLink}`;

      sendMail(useremail, "Verification Required", message);

      return res.status(401).json({
        message: `Forget password email sent to ${useremail}`,
      });
    }

    next();
  } catch (err) {
    console.error("Auth middleware error:", err);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

module.exports = authMiddleware;
