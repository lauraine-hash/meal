const express = require("express");
const router = express.Router();
const profileController = require("../controller/profileController");
const { verifyToken } = require("../middleware/auth");

router.get("/", verifyToken, profileController.getProfile);
router.put("/", verifyToken, profileController.updateProfile);

module.exports = router;
