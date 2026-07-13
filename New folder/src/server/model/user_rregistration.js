const pool = require("../config/db");

// Backs usercontroller.js (mounted at /api/users - the canonical
// register/login endpoints per server.js comments).

async function findUserByEmail(email) {
  const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
  return rows[0] || null;
}

async function createUser(username, email, hashedPassword, phone) {
  const [result] = await pool.query(
    "INSERT INTO users (username, email, password, phone, role) VALUES (?, ?, ?, ?, 'client')",
    [username, email, hashedPassword, phone || ""]
  );

  return {
    id: result.insertId,
    username,
    email,
    phone: phone || "",
    role: "client",
  };
}

async function setResetCode(userId, codeHash, expiresAt) {
  await pool.query(
    "UPDATE users SET reset_code_hash = ?, reset_code_expires = ? WHERE id = ?",
    [codeHash, expiresAt, userId]
  );
}

async function clearResetCode(userId) {
  await pool.query(
    "UPDATE users SET reset_code_hash = NULL, reset_code_expires = NULL WHERE id = ?",
    [userId]
  );
}

async function updatePassword(userId, hashedPassword) {
  await pool.query("UPDATE users SET password = ? WHERE id = ?", [hashedPassword, userId]);
}

module.exports = {
  findUserByEmail,
  createUser,
  setResetCode,
  clearResetCode,
  updatePassword,
};
