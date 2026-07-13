const SavedRecipeModel = require("../model/savedRecipeModel");

const savedRecipeController = {
  // POST /api/saved-recipes  { recipeId }
  async saveRecipe(req, res) {
    try {
      const userId = req.user.id;
      const { recipeId } = req.body;

      if (!recipeId) {
        return res.status(400).json({
          success: false,
          message: "recipeId is required",
        });
      }

      await SavedRecipeModel.saveRecipe(userId, recipeId);

      return res.status(201).json({
        success: true,
        message: "Recipe saved",
      });
    } catch (error) {
      console.error("Save recipe error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to save recipe",
      });
    }
  },

  // GET /api/saved-recipes
  async getSavedRecipes(req, res) {
    try {
      const userId = req.user.id;
      const recipes = await SavedRecipeModel.getSavedRecipes(userId);

      return res.status(200).json({
        success: true,
        data: recipes,
      });
    } catch (error) {
      console.error("Get saved recipes error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch saved recipes",
      });
    }
  },

  // DELETE /api/saved-recipes/:recipeId
  async unsaveRecipe(req, res) {
    try {
      const userId = req.user.id;
      const { recipeId } = req.params;

      const deleted = await SavedRecipeModel.unsaveRecipe(userId, recipeId);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: "Saved recipe not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Recipe removed from saved list",
      });
    } catch (error) {
      console.error("Unsave recipe error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to remove saved recipe",
      });
    }
  },
};

module.exports = savedRecipeController;
