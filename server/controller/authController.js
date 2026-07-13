const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const AuthModel = require("../model/authModel");

const authController = {
  // REGISTER
  async register(req, res) {
    try {
      const { username, email, password, phone } = req.body;

      if (!username || !email || !password) {
        return res.status(400).json({
          success: false,
          message: "All required fields must be filled",
        });
      }

      const existingUser = await AuthModel.findUserByEmail(email);

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: "User already exists",
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const userId = await AuthModel.createUser({
        username,
        email,
        password: hashedPassword,
        phone,
        role: "client",
      });

      return res.status(201).json({
        success: true,
        message: "User registered successfully",
        userId,
      });
    } catch (error) {
      console.error("Register error:", error);
      return res.status(500).json({
        success: false,
        message: "Server error during registration",
      });
    }
  },

  // LOGIN
  async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: "Email and password required",
        });
      }

      const user = await AuthModel.findUserByEmail(email);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: "Invalid credentials",
        });
      }

      const token = jwt.sign(
        {
          id: user.id,
          email: user.email,
          role: user.role,
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      return res.status(200).json({
        success: true,
        message: "Login successful",
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
      });
    } catch (error) {
      console.error("Login error:", error);
      return res.status(500).json({
        success: false,
        message: "Server error during login",
      });
    }
  },
};

module.exports = authController;