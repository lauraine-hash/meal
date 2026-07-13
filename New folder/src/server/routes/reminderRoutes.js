const express = require("express");
const router = express.Router();
const reminderController = require("../controller/reminderController");
const { verifyToken } = require("../middleware/auth");

router.get("/", verifyToken, reminderController.getPreferences);
router.put("/", verifyToken, reminderController.updatePreferences);

module.exports = router;
