const express = require("express");
const router = express.Router();
const { requestOwner } = require("../controller/ownerRequestController");
const { verifyToken } = require("../middleware/auth");

// Mounted at /api in server.js -> POST /api/owner-request
router.post("/owner-request", verifyToken, requestOwner);

module.exports = router;
