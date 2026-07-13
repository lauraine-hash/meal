const express = require("express");
const router = express.Router();
const savedRecipeController = require("../controller/savedRecipeController");
const { verifyToken } = require("../middleware/auth");

router.get("/", verifyToken, savedRecipeController.getSavedRecipes);
router.post("/", verifyToken, savedRecipeController.saveRecipe);
router.delete("/:recipeId", verifyToken, savedRecipeController.unsaveRecipe);

module.exports = router;
