const pool = require("../config/db");

const FavoriteModel = {
  async addFavorite(userId, restaurantId) {
    const [existing] = await pool.query(
      "SELECT id FROM favorites WHERE user_id = ? AND restaurant_id = ?",
      [userId, restaurantId]
    );
    if (existing.length > 0) return existing[0].id;

    const [result] = await pool.query(
      "INSERT INTO favorites (user_id, restaurant_id) VALUES (?, ?)",
      [userId, restaurantId]
    );
    return result.insertId;
  },

  async getFavorites(userId) {
    const [rows] = await pool.query(
      `SELECT f.id AS favorite_id, r.*
       FROM favorites f
       JOIN restaurants r ON f.restaurant_id = r.id
       WHERE f.user_id = ?
       ORDER BY f.id DESC`,
      [userId]
    );
    return rows;
  },

  async removeFavorite(userId, favoriteId) {
    const [result] = await pool.query(
      "DELETE FROM favorites WHERE id = ? AND user_id = ?",
      [favoriteId, userId]
    );
    return result.affectedRows > 0;
  },
};

module.exports = FavoriteModel;
