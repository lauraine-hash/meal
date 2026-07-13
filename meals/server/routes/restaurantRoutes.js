const express = require("express");
const router = express.Router();
const restaurantController = require("../controller/restaurantController");
const { verifyToken, requireRole } = require("../middleware/auth");
const { uploadRestaurantImage } = require("../config/upload");

// Public
router.get("/", restaurantController.getRestaurants);

// Owner - must come before "/:id" so "owner/mine" isn't swallowed by it
router.get("/owner/mine", verifyToken, requireRole(["owner", "admin"]), restaurantController.getMyRestaurants);

router.get("/:id", restaurantController.getRestaurantById);
router.get("/:id/images", restaurantController.getGalleryImages);

router.post(
  "/",
  verifyToken,
  requireRole(["owner", "admin"]),
  uploadRestaurantImage.single("image"),
  restaurantController.createRestaurant
);

router.put(
  "/:id",
  verifyToken,
  requireRole(["owner", "admin"]),
  uploadRestaurantImage.single("image"),
  restaurantController.updateRestaurant
);

router.post(
  "/:id/images",
  verifyToken,
  requireRole(["owner", "admin"]),
  uploadRestaurantImage.single("image"),
  restaurantController.addGalleryImage
);

router.delete("/images/:imageId", verifyToken, requireRole(["owner", "admin"]), restaurantController.deleteGalleryImage);

router.get("/:id/campay-status", verifyToken, requireRole(["owner", "admin"]), restaurantController.getCampayStatus);
router.post("/:id/campay-credentials", verifyToken, requireRole(["owner", "admin"]), restaurantController.setCampayCredentials);

module.exports = router;
