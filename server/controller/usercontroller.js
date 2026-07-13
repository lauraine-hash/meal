const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const {
  findUserByEmail,
  createUser,
  setResetCode,
  clearResetCode,
  updatePassword,
} = require("../model/user_rregistration");
const { sendMail } = require("../config/mailer");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d][\d\s]{7,14}$/;
const RESET_CODE_TTL_MINUTES = 15;
const JWT_SECRET = process.env.JWT_SECRET || "dev-jwt-secret-change-me";

// REGISTER
const registerUser = async (req, res) => {
  try {
    const username = (req.body.username || "").trim();
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";
    const phone = (req.body.phone || "").trim();

    // ---- Validation ----
    if (!username || !email || !password) {
      return res.status(400).json({
        message: "Username, email and password are required"
      });
    }

    if (username.length < 2 || username.length > 50) {
      return res.status(400).json({
        message: "Username must be between 2 and 50 characters"
      });
    }

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        message: "Please enter a valid email address"
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters"
      });
    }

    if (phone && !PHONE_REGEX.test(phone)) {
      return res.status(400).json({
        message: "Please enter a valid phone number"
      });
    }

    const existingUser = await findUserByEmail(email);

    if (existingUser) {
      return res.status(409).json({
        message: "Email already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await createUser(
      username,
      email,
      hashedPassword,
      phone
    );

    const token = jwt.sign(
      {
        id: newUser.id,
        role: newUser.role
      },
      JWT_SECRET,
      {
        expiresIn: "7d"
      }
    );

    res.status(201).json({
      token,
      user: newUser
    });

  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({
      message: "Something went wrong creating your account. Please try again."
    });
  }
};

// LOGIN
const loginUser = async (req, res) => {
  try {
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const user = await findUserByEmail(email);

    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials"
      });
    }

    if (user.status === "suspended") {
      return res.status(403).json({
        message: "Your account has been suspended. Contact support for help."
      });
    }

    const match = await bcrypt.compare(
      password,
      user.password
    );

    if (!match) {
      return res.status(401).json({
        message: "Invalid credentials"
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role
      },
      JWT_SECRET,
      {
        expiresIn: "7d"
      }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });

  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({
      message: "Something went wrong logging in. Please try again."
    });
  }
};

// FORGOT PASSWORD - request a code
const forgotPassword = async (req, res) => {
  try {
    const email = (req.body.email || "").trim().toLowerCase();

    if (!email || !EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        message: "Please enter a valid email address"
      });
    }

    const user = await findUserByEmail(email);

    // Always respond the same way whether or not the account exists,
    // so this endpoint can't be used to check which emails are registered.
    const genericResponse = {
      message: "If an account exists for that email, a verification code has been sent."
    };

    if (!user) {
      return res.json(genericResponse);
    }

    // 6-digit numeric code, e.g. "042819" - crypto.randomInt is
    // cryptographically secure, unlike Math.random()
    const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
    const codeHash = await bcrypt.hash(code, 10);
    const expiresAt = new Date(Date.now() + RESET_CODE_TTL_MINUTES * 60 * 1000);

    await setResetCode(user.id, codeHash, expiresAt);

    await sendMail({
      to: user.email,
      subject: "Your Meal Labs password reset code",
      html: `
        <p>Hi ${user.username || "there"},</p>
        <p>Use this code to reset your password. It expires in ${RESET_CODE_TTL_MINUTES} minutes:</p>
        <p style="font-size: 28px; font-weight: 700; letter-spacing: 4px;">${code}</p>
        <p>If you didn't request this, you can safely ignore this email - your password won't change.</p>
      `,
    });

    return res.json(genericResponse);
  } catch (err) {
    console.error("Forgot password error:", err);
    res.status(500).json({
      message: "Something went wrong. Please try again."
    });
  }
};

// RESET PASSWORD - verify code and set a new password
const resetPassword = async (req, res) => {
  try {
    const email = (req.body.email || "").trim().toLowerCase();
    const code = (req.body.code || "").trim();
    const newPassword = req.body.newPassword || "";

    if (!email || !code || !newPassword) {
      return res.status(400).json({
        message: "Email, code, and a new password are required"
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters"
      });
    }

    const user = await findUserByEmail(email);

    if (!user || !user.reset_code_hash || !user.reset_code_expires) {
      return res.status(400).json({
        message: "Invalid or expired code. Please request a new one."
      });
    }

    if (new Date(user.reset_code_expires).getTime() < Date.now()) {
      await clearResetCode(user.id);
      return res.status(400).json({
        message: "This code has expired. Please request a new one."
      });
    }

    const codeMatches = await bcrypt.compare(code, user.reset_code_hash);

    if (!codeMatches) {
      return res.status(400).json({
        message: "Incorrect code. Please check and try again."
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await updatePassword(user.id, hashedPassword);
    // Single-use: clear the code so it can't be replayed
    await clearResetCode(user.id);

    return res.json({
      message: "Password reset successfully. You can now log in."
    });
  } catch (err) {
    console.error("Reset password error:", err);
    res.status(500).json({
      message: "Something went wrong. Please try again."
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  forgotPassword,
  resetPassword
};