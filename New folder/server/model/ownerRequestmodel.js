const pool = require("../config/db");

const OwnerRequest = {
  async hasPendingRequest(userId) {
    const [rows] = await pool.query(
      "SELECT id FROM owner_requests WHERE user_id = ? AND status = 'pending'",
      [userId]
    );
    return rows.length > 0;
  },

  async createRequest(userId, restaurantName, phone, description) {
    const [result] = await pool.query(
      `INSERT INTO owner_requests (user_id, restaurant_name, phone, description, status)
       VALUES (?, ?, ?, ?, 'pending')`,
      [userId, restaurantName, phone, description || null]
    );
    return result;
  },

  // status filter is optional (admin can view all or just "pending")
  async getAllRequests(status) {
    let query = `
      SELECT r.*, u.username, u.email
      FROM owner_requests r
      JOIN users u ON r.user_id = u.id
    `;
    const params = [];

    if (status) {
      query += " WHERE r.status = ?";
      params.push(status);
    }

    query += " ORDER BY r.created_at DESC";

    const [rows] = await pool.query(query, params);
    return rows;
  },

  async getRequestById(id) {
    const [rows] = await pool.query(
      `SELECT r.*, u.username, u.email
       FROM owner_requests r
       JOIN users u ON r.user_id = u.id
       WHERE r.id = ?`,
      [id]
    );
    return rows[0] || null;
  },

  async updateStatus(id, status, reason) {
    const [result] = await pool.query(
      "UPDATE owner_requests SET status = ?, admin_reason = ? WHERE id = ?",
      [status, reason || null, id]
    );
    return result.affectedRows > 0;
  },
};

module.exports = OwnerRequest;
