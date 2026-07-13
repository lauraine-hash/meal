const pool = require("../config/db");

const SavedRecipeModel = {
  async saveRecipe(userId, recipeId) {
    // UNIQUE KEY (user_id, recipe_id) - saving twice is a harmless no-op
    await pool.query(
      "INSERT IGNORE INTO saved_recipes (user_id, recipe_id) VALUES (?, ?)",
      [userId, recipeId]
    );
  },

  async getSavedRecipes(userId) {
    const [rows] = await pool.query(
      `SELECT r.*, sr.created_at AS saved_at
       FROM saved_recipes sr
       JOIN recipes r ON sr.recipe_id = r.id
       WHERE sr.user_id = ?
       ORDER BY sr.created_at DESC`,
      [userId]
    );
    return rows;
  },

  async unsaveRecipe(userId, recipeId) {
    const [result] = await pool.query(
      "DELETE FROM saved_recipes WHERE user_id = ? AND recipe_id = ?",
      [userId, recipeId]
    );
    return result.affectedRows > 0;
  },
};

module.exports = SavedRecipeModel;
