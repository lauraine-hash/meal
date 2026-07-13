const pool = require("../config/db");

const CampayTransactionModel = {
  async create({ reference, purpose, userId, orderId, phone, amount }) {
    const [result] = await pool.query(
      `INSERT INTO campay_transactions
         (reference, purpose, user_id, order_id, phone, amount, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [reference, purpose, userId, orderId || null, phone || null, amount]
    );
    return result.insertId;
  },

  async getByReference(reference) {
    const [rows] = await pool.query(
      "SELECT * FROM campay_transactions WHERE reference = ?",
      [reference]
    );
    return rows[0] || null;
  },

  // Only transitions out of "pending" - returns false if it was already
  // resolved (by the other of webhook/poll racing this call), so callers
  // can safely no-op instead of double-processing a payment.
  async markStatus(reference, status) {
    const [result] = await pool.query(
      "UPDATE campay_transactions SET status = ?, resolved_at = NOW() WHERE reference = ? AND status = 'pending'",
      [status, reference]
    );
    return result.affectedRows > 0;
  },
};

module.exports = CampayTransactionModel;
