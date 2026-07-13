const pool = require("../config/db");

const RecipeRequestModel = {
  async createRequest(userId, { name, description, category, ingredients, instructions, image, youtube_url }) {
    try {
      const [result] = await pool.query(
        `INSERT INTO recipe_requests (user_id, name, description, category, ingredients, instructions, image, youtube_url, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
        [userId, name, description || null, category || null, ingredients || null, instructions || null, image || null, youtube_url || null]
      );
      return result.insertId;
    } catch (error) {
      // Graceful fallback if migrations/2026_07_add_recipe_request_youtube.sql
      // hasn't been run yet - the request still gets saved, just without a video.
      if (error.code !== "ER_BAD_FIELD_ERROR") throw error;

      const [result] = await pool.query(
        `INSERT INTO recipe_requests (user_id, name, description, category, ingredients, instructions, image, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')`,
        [userId, name, description || null, category || null, ingredients || null, instructions || null, image || null]
      );
      return result.insertId;
    }
  },

  async getUserRequests(userId) {
    const [rows] = await pool.query(
      "SELECT * FROM recipe_requests WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );
    return rows;
  },

  async getAllRequests() {
    const [rows] = await pool.query(
      `SELECT rr.*, u.username, u.email
       FROM recipe_requests rr
       JOIN users u ON rr.user_id = u.id
       ORDER BY rr.created_at DESC`
    );
    return rows;
  },

  async getRequestById(id) {
    const [rows] = await pool.query(
      `SELECT rr.*, u.username, u.email
       FROM recipe_requests rr
       JOIN users u ON rr.user_id = u.id
       WHERE rr.id = ?`,
      [id]
    );
    return rows[0] || null;
  },

  async updateStatus(id, status) {
    const [result] = await pool.query(
      "UPDATE recipe_requests SET status = ? WHERE id = ?",
      [status, id]
    );
    return result.affectedRows > 0;
  },

  // ADMIN: edit a submission before approving it (fix a typo, tighten the
  // instructions, swap a broken image link, etc.) without having to
  // reject-and-ask the user to resubmit. Only touches fields that were
  // actually passed in.
  async updateRequest(id, fields) {
    const editable = ["name", "description", "category", "ingredients", "instructions", "image", "youtube_url"];
    const updates = editable.filter((key) => fields[key] !== undefined);

    if (updates.length === 0) return false;

    const setClause = updates.map((key) => `${key} = ?`).join(", ");
    const values = updates.map((key) => fields[key] || null);

    try {
      const [result] = await pool.query(
        `UPDATE recipe_requests SET ${setClause} WHERE id = ?`,
        [...values, id]
      );
      return result.affectedRows > 0;
    } catch (error) {
      if (error.code !== "ER_BAD_FIELD_ERROR" || !updates.includes("youtube_url")) throw error;

      // youtube_url column not migrated yet - retry without it.
      const fallbackUpdates = updates.filter((key) => key !== "youtube_url");
      if (fallbackUpdates.length === 0) return false;

      const fallbackSetClause = fallbackUpdates.map((key) => `${key} = ?`).join(", ");
      const fallbackValues = fallbackUpdates.map((key) => fields[key] || null);

      const [result] = await pool.query(
        `UPDATE recipe_requests SET ${fallbackSetClause} WHERE id = ?`,
        [...fallbackValues, id]
      );
      return result.affectedRows > 0;
    }
  },
};

module.exports = RecipeRequestModel;
