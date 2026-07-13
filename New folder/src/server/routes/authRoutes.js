const express = require("express");
const router = express.Router();
const authController = require("../controller/authController");

// Legacy/duplicate of /api/users - kept mounted so nothing breaks,
// new frontend work should use /api/users (see server.js comment).
router.post("/register", authController.register);
router.post("/login", authController.login);

module.exports = router;
