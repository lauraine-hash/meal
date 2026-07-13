const pool = require("../config/db");

const Ingredient = {
  async getIngredientsByRecipeId(recipeId) {
    const [rows] = await pool.query(
      `SELECT i.id, i.name, i.image, i.benefits, ri.quantity, ri.unit, ri.notes
       FROM recipe_ingredients ri
       JOIN ingredients i ON ri.ingredient_id = i.id
       WHERE ri.recipe_id = ?`,
      [recipeId]
    );
    return rows;
  },
};

module.exports = Ingredient;
