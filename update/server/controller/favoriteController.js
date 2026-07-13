const FavoriteModel = require("../model/favoriteModel");

const favoriteController = {
  // ADD FAVORITE RESTAURANT
  async addFavorite(req, res) {
    try {
      const userId = req.user.id;
      const { restaurantId } = req.body;

      if (!restaurantId) {
        return res.status(400).json({
          success: false,
          message: "Restaurant ID is required",
        });
      }

      const id = await FavoriteModel.addFavorite(userId, restaurantId);

      return res.status(201).json({
        success: true,
        message: "Restaurant saved to favorites",
        favoriteId: id,
      });
    } catch (error) {
      console.error("Add favorite error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to save favorite",
      });
    }
  },

  // GET FAVORITES
  async getFavorites(req, res) {
    try {
      const userId = req.user.id;

      const favorites = await FavoriteModel.getFavorites(userId);

      return res.status(200).json({
        success: true,
        data: favorites,
      });
    } catch (error) {
      console.error("Get favorites error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch favorites",
      });
    }
  },

  // REMOVE FAVORITE
  async removeFavorite(req, res) {
    try {
      const userId = req.user.id;
      const favoriteId = req.params.id;

      const deleted = await FavoriteModel.removeFavorite(
        userId,
        favoriteId
      );

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: "Favorite not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Removed from favorites",
      });
    } catch (error) {
      console.error("Remove favorite error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to remove favorite",
      });
    }
  },
};

module.exports = favoriteController;