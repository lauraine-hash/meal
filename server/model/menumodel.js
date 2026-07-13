const pool = require("../config/db");

const Menu = {
  async createMenu(restaurantId, name, description, price, image) {
    const [result] = await pool.query(
      "INSERT INTO menus (restaurant_id, name, description, price, image) VALUES (?, ?, ?, ?, ?)",
      [restaurantId, name, description || null, price || null, image]
    );
    return result.insertId;
  },

  async getMenusByRestaurant(restaurantId) {
    const [rows] = await pool.query(
      "SELECT * FROM menus WHERE restaurant_id = ? ORDER BY id DESC",
      [restaurantId]
    );
    return rows;
  },

  // Used for ownership checks - joins to restaurants to get owner_id
  async getMenuOwner(menuId) {
    const [rows] = await pool.query(
      `SELECT m.*, r.owner_id
       FROM menus m
       JOIN restaurants r ON m.restaurant_id = r.id
       WHERE m.id = ?`,
      [menuId]
    );
    return rows[0] || null;
  },

  async updateMenu(menuId, name, description, price, image) {
    const [result] = await pool.query(
      "UPDATE menus SET name = ?, description = ?, price = ?, image = ? WHERE id = ?",
      [name, description || null, price || null, image, menuId]
    );
    return result.affectedRows > 0;
  },

  async deleteMenu(menuId) {
    const [result] = await pool.query("DELETE FROM menus WHERE id = ?", [menuId]);
    return result.affectedRows > 0;
  },
};

module.exports = Menu;
