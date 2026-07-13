const pool = require("../config/db");

const DashboardModel = {
  // Quick per-user summary card stats for the client dashboard
  async getDashboardStats(userId) {
    const [[orderStats]] = await pool.query(
      `SELECT COUNT(*) AS totalOrders,
              COALESCE(SUM(total_amount), 0) AS totalSpent
       FROM orders WHERE user_id = ? AND payment_status = 'paid'`,
      [userId]
    );

    const [[savedRecipeStats]] = await pool.query(
      "SELECT COUNT(*) AS totalSavedRecipes FROM saved_recipes WHERE user_id = ?",
      [userId]
    );

    const [[favoriteStats]] = await pool.query(
      "SELECT COUNT(*) AS totalFavorites FROM favorites WHERE user_id = ?",
      [userId]
    );

    const [recentOrders] = await pool.query(
      `SELECT o.id, o.total_amount, o.status, o.created_at, r.name AS restaurant_name
       FROM orders o
       JOIN restaurants r ON o.restaurant_id = r.id
       WHERE o.user_id = ? AND o.payment_status = 'paid'
       ORDER BY o.created_at DESC
       LIMIT 5`,
      [userId]
    );

    return {
      totalOrders: orderStats.totalOrders,
      totalSpent: orderStats.totalSpent,
      totalSavedRecipes: savedRecipeStats.totalSavedRecipes,
      totalFavorites: favoriteStats.totalFavorites,
      recentOrders,
    };
  },
};

module.exports = DashboardModel;
