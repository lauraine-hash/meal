const express = require("express");
const router = express.Router();
const dashboardController = require("../controller/dashboardController");
const { verifyToken } = require("../middleware/auth");

router.get("/", verifyToken, dashboardController.getDashboardStats);

module.exports = router;
