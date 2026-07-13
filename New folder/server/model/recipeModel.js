const pool = require("../config/db");

const Recipe = {
  async getAllRecipes() {
    const [rows] = await pool.query("SELECT * FROM recipes ORDER BY id DESC");
    return rows;
  },

  async getRecipeById(id) {
    const [rows] = await pool.query("SELECT * FROM recipes WHERE id = ?", [id]);
    return rows[0] || null;
  },

  async createRecipe({ name, image, youtube_id, calories, preparation_time, difficulty, instructions, categories }) {
    const [result] = await pool.query(
      `INSERT INTO recipes (name, image, youtube_id, calories, preparation_time, difficulty, instructions, categories)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        image || null,
        youtube_id || null,
        calories || null,
        preparation_time || null,
        difficulty || null,
        instructions || null,
        categories || "meal",
      ]
    );
    return result.insertId;
  },
};

module.exports = Recipe;
