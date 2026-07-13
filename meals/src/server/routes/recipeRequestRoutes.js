const express = require("express");
const router = express.Router();
const recipeRequestController = require("../controller/recipeRequestController");
const { verifyToken, requireRole } = require("../middleware/auth");

router.post("/", verifyToken, recipeRequestController.createRequest);
router.get("/mine", verifyToken, recipeRequestController.getUserRequests);

router.get("/", verifyToken, requireRole("admin"), recipeRequestController.getAllRequests);
router.put("/:id", verifyToken, requireRole("admin"), recipeRequestController.updateRequest);
router.post("/:id/approve", verifyToken, requireRole("admin"), recipeRequestController.approveRequest);
router.post("/:id/reject", verifyToken, requireRole("admin"), recipeRequestController.rejectRequest);

module.exports = router;
