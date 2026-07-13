const pool = require("../config/db");

const NotificationModel = {
  // Generic user-facing notification (client, admin, etc.)
  async createNotification(userId, message, type) {
    const [result] = await pool.query(
      "INSERT INTO notifications (user_id, message, type) VALUES (?, ?, ?)",
      [userId, message, type || null]
    );
    return result.insertId;
  },

  // Owner-facing notification, scoped to a restaurant (new order, new review, ...)
  async createOwnerNotification(ownerId, restaurantId, message, type) {
    const [result] = await pool.query(
      "INSERT INTO notifications (owner_id, restaurant_id, message, type) VALUES (?, ?, ?, ?)",
      [ownerId, restaurantId, message, type || null]
    );
    return result.insertId;
  },

  async getNotifications(userId) {
    const [rows] = await pool.query(
      "SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );
    return rows;
  },

  async getUnreadCount(userId) {
    const [rows] = await pool.query(
      "SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND is_read = 0",
      [userId]
    );
    return rows[0].count;
  },

  async markAsRead(notificationId, userId) {
    const [result] = await pool.query(
      "UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?",
      [notificationId, userId]
    );
    return result.affectedRows > 0;
  },

  async getOwnerNotifications(ownerId) {
    const [rows] = await pool.query(
      "SELECT * FROM notifications WHERE owner_id = ? ORDER BY created_at DESC",
      [ownerId]
    );
    return rows;
  },

  async getOwnerUnreadCount(ownerId) {
    const [rows] = await pool.query(
      "SELECT COUNT(*) AS count FROM notifications WHERE owner_id = ? AND is_read = 0",
      [ownerId]
    );
    return rows[0].count;
  },

  async markOwnerNotificationAsRead(notificationId, ownerId) {
    const [result] = await pool.query(
      "UPDATE notifications SET is_read = 1 WHERE id = ? AND owner_id = ?",
      [notificationId, ownerId]
    );
    return result.affectedRows > 0;
  },
};

module.exports = NotificationModel;
