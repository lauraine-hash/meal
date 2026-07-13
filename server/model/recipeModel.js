const pool = require("../config/db");

const Recipe = {
  async getAllRecipes(filters = {}) {
    const where = [];
    const params = [];

    if (filters.country) {
      where.push("country = ?");
      params.push(filters.country);
    }

    const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

    try {
      const [rows] = await pool.query(
        `SELECT * FROM recipes ${whereSql} ORDER BY country ASC, id DESC`,
        params
      );
      return rows;
    } catch (error) {
      if (error.code !== "ER_BAD_FIELD_ERROR") throw error;
      const [rows] = await pool.query("SELECT * FROM recipes ORDER BY id DESC");
      return rows;
    }
  },

  async getRecipesGroupedByCountry() {
    try {
      const [rows] = await pool.query(
        "SELECT COALESCE(NULLIF(country, ''), 'International') AS country, COUNT(*) AS total FROM recipes GROUP BY country ORDER BY country ASC"
      );
      return rows;
    } catch (error) {
      if (error.code !== "ER_BAD_FIELD_ERROR") throw error;
      const [rows] = await pool.query("SELECT 'International' AS country, COUNT(*) AS total FROM recipes");
      return rows;
    }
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
