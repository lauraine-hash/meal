const express = require("express");
const router = express.Router();
const { createReview, getReviewsByRestaurant, getOwnerReviews } = require("../controller/reviewController");
const { verifyToken, requireRole } = require("../middleware/auth");

router.get("/owner/mine", verifyToken, requireRole(["owner", "admin"]), getOwnerReviews);
router.get("/:restaurantId", getReviewsByRestaurant);
router.post("/", verifyToken, createReview);

module.exports = router;
