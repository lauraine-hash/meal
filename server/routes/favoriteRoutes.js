const express = require("express");
const router = express.Router();
const favoriteController = require("../controller/favoriteController");
const { verifyToken } = require("../middleware/auth");

router.get("/", verifyToken, favoriteController.getFavorites);
router.post("/", verifyToken, favoriteController.addFavorite);
router.delete("/:id", verifyToken, favoriteController.removeFavorite);

module.exports = router;
