const pool = require("../config/db");

const AiChatModel = {
  async getMessages(userId) {
    const [rows] = await pool.query(
      "SELECT * FROM ai_chats WHERE user_id = ? ORDER BY created_at ASC",
      [userId]
    );
    return rows;
  },

  async saveMessage(userId, message, sender) {
    const [result] = await pool.query(
      "INSERT INTO ai_chats (user_id, message, sender) VALUES (?, ?, ?)",
      [userId, message, sender]
    );
    return result.insertId;
  },

  // Counts only the user's own messages (not AI replies) against the free limit
  async countUserMessages(userId) {
    const [rows] = await pool.query(
      "SELECT COUNT(*) AS count FROM ai_chats WHERE user_id = ? AND sender = 'user'",
      [userId]
    );
    return rows[0].count;
  },

  async deleteMessage(userId, messageId) {
    const [result] = await pool.query(
      "DELETE FROM ai_chats WHERE id = ? AND user_id = ?",
      [messageId, userId]
    );
    return result.affectedRows > 0;
  },

  async clearChat(userId) {
    await pool.query("DELETE FROM ai_chats WHERE user_id = ?", [userId]);
  },
};

module.exports = AiChatModel;
