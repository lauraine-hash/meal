const express = require("express");
const router = express.Router();
const aiChatController = require("../controller/aiChatController");
const { verifyToken } = require("../middleware/auth");

router.get("/", verifyToken, aiChatController.getMessages);
router.post("/", verifyToken, aiChatController.sendMessage);
router.delete("/clear", verifyToken, aiChatController.clearChat);
router.delete("/:id", verifyToken, aiChatController.deleteMessage);

module.exports = router;
