const express = require("express");
const router = express.Router();
const menuController = require("../controller/menuController");
const { verifyToken, requireRole } = require("../middleware/auth");
const { uploadMenuImage } = require("../config/upload");

router.get("/:restaurantId", menuController.getMenus);

router.post(
  "/",
  verifyToken,
  requireRole(["owner", "admin"]),
  uploadMenuImage.single("image"),
  menuController.createMenu
);

router.put(
  "/:id",
  verifyToken,
  requireRole(["owner", "admin"]),
  uploadMenuImage.single("image"),
  menuController.updateMenu
);

router.delete("/:id", verifyToken, requireRole(["owner", "admin"]), menuController.deleteMenu);

module.exports = router;
