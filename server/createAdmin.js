// One-off script to create an admin user directly in the database.
// Usage: node server/createAdmin.js "Admin Name" admin@example.com "somePassword" "699000000"
require("dotenv").config();
const bcrypt = require("bcryptjs");
const pool = require("./config/db");

async function main() {
  const [username, email, password, phone] = process.argv.slice(2);

  if (!username || !email || !password) {
    console.log('Usage: node server/createAdmin.js "Admin Name" admin@example.com "password" "699000000"');
    process.exit(1);
  }

  const [existing] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);
  if (existing.length > 0) {
    console.log(`A user with email ${email} already exists (id ${existing[0].id}).`);
    process.exit(1);
  }

  const hashed = await bcrypt.hash(password, 10);

  const [result] = await pool.query(
    "INSERT INTO users (username, email, password, phone, role) VALUES (?, ?, ?, ?, 'admin')",
    [username, email, hashed, phone || ""]
  );

  console.log(`Admin user created: id=${result.insertId}, email=${email}`);
  process.exit(0);
}

main().catch((err) => {
  console.error("Failed to create admin:", err);
  process.exit(1);
});
