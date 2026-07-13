const express = require("express");
const router = express.Router();
const adminController = require("../controller/adminController");
const { verifyToken, requireRole } = require("../middleware/auth");

router.use(verifyToken, requireRole("admin"));

router.get("/overview", adminController.getOverview);
router.get("/users", adminController.getUsers);
router.put("/users/:id/status", adminController.updateUserStatus);

router.get("/owner-requests", adminController.getOwnerRequests);
router.post("/owner-requests/:id/approve", adminController.approveOwnerRequest);
router.post("/owner-requests/:id/reject", adminController.rejectOwnerRequest);

module.exports = router;
