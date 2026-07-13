const express = require("express");
const router = express.Router();
const notificationController = require("../controller/notificationController");
const { verifyToken, requireRole } = require("../middleware/auth");

router.get("/", verifyToken, notificationController.getNotifications);
router.put("/:id/read", verifyToken, notificationController.markAsRead);

router.get("/owner", verifyToken, requireRole(["owner", "admin"]), notificationController.getOwnerNotifications);
router.put("/owner/:id/read", verifyToken, requireRole(["owner", "admin"]), notificationController.markOwnerNotificationAsRead);

module.exports = router;
