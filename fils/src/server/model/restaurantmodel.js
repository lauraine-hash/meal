const pool = require("../config/db");

// Every public-facing restaurant column EXCEPT the CamPay credential
// columns - used everywhere restaurants are listed/viewed publicly.
// campay_configured (just a boolean) IS safe to include - the frontend
// checkout flow needs to know whether a restaurant can accept payment
// yet. The username and especially the encrypted password never should
// be selected here.
const PUBLIC_COLUMNS = `
  id, owner_id, name, description, address, phone, image,
  average_rating, status, created_at, latitude, longitude, campay_configured
`;

// Fallback column list for before migrations/003_per_restaurant_campay.sql
// has been run - same idea as the graceful-degradation pattern used
// elsewhere (see orderModel.js). Restaurants just won't report a
// campay_configured status until the migration runs.
const PUBLIC_COLUMNS_LEGACY = `
  id, owner_id, name, description, address, phone, image,
  average_rating, status, created_at, latitude, longitude
`;

async function queryWithFallback(columns, whereClauseAndRest, params) {
  try {
    return await pool.query(`SELECT ${columns} FROM restaurants ${whereClauseAndRest}`, params);
  } catch (error) {
    if (error.code !== "ER_BAD_FIELD_ERROR") throw error;
    return pool.query(`SELECT ${PUBLIC_COLUMNS_LEGACY} FROM restaurants ${whereClauseAndRest}`, params);
  }
}

const Restaurant = {
  async createRestaurant({ owner_id, name, description, address, phone, image, latitude, longitude }) {
    const [result] = await pool.query(
      `INSERT INTO restaurants (owner_id, name, description, address, phone, image, latitude, longitude)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [owner_id, name, description || null, address || null, phone || null, image, latitude || null, longitude || null]
    );
    return result;
  },

  async getAllRestaurants() {
    const [rows] = await queryWithFallback(PUBLIC_COLUMNS, "WHERE status = 'active' ORDER BY id DESC", []);
    return rows;
  },

  async getRestaurantById(id) {
    const [rows] = await queryWithFallback(PUBLIC_COLUMNS, "WHERE id = ?", [id]);
    return rows[0] || null;
  },

  async getRestaurantsByOwner(ownerId) {
    const [rows] = await queryWithFallback(PUBLIC_COLUMNS, "WHERE owner_id = ? ORDER BY id DESC", [ownerId]);
    return rows;
  },

  async updateRestaurant(id, ownerId, fields) {
    const updatable = ["name", "description", "address", "phone", "latitude", "longitude", "image"];
    const setClauses = [];
    const values = [];

    for (const key of updatable) {
      if (fields[key] !== undefined && fields[key] !== null) {
        setClauses.push(`${key} = ?`);
        values.push(fields[key]);
      }
    }

    if (setClauses.length === 0) return false;

    values.push(id, ownerId);

    const [result] = await pool.query(
      `UPDATE restaurants SET ${setClauses.join(", ")} WHERE id = ? AND owner_id = ?`,
      values
    );
    return result.affectedRows > 0;
  },

  async addRestaurantImage(restaurantId, imagePath) {
    const [result] = await pool.query(
      "INSERT INTO restaurant_images (restaurant_id, image) VALUES (?, ?)",
      [restaurantId, imagePath]
    );
    return result.insertId;
  },

  async getRestaurantImages(restaurantId) {
    const [rows] = await pool.query(
      "SELECT * FROM restaurant_images WHERE restaurant_id = ? ORDER BY id DESC",
      [restaurantId]
    );
    return rows;
  },

  // Deletion is scoped to images belonging to restaurants owned by this user
  async deleteRestaurantImage(imageId, ownerId) {
    const [result] = await pool.query(
      `DELETE ri FROM restaurant_images ri
       JOIN restaurants r ON ri.restaurant_id = r.id
       WHERE ri.id = ? AND r.owner_id = ?`,
      [imageId, ownerId]
    );
    return result.affectedRows > 0;
  },

  // ---- Per-restaurant CamPay credentials (direct-to-restaurant payments) ----
  //
  // IMPORTANT: campay_password_encrypted is never returned by
  // getRestaurantById/getAllRestaurants/etc - only the dedicated methods
  // below ever touch it, and getCampayCredentials is the only one that
  // decrypts it. This keeps the raw credential from accidentally leaking
  // into an API response that was only meant to show restaurant details.
  //
  // All four throw a clear MIGRATION_NOT_RUN error (caught by
  // controllers) if migrations/003_per_restaurant_campay.sql hasn't run
  // yet - unlike some other graceful-degradation cases elsewhere, there
  // is no sensible fallback for "is payment configured" if the columns
  // that track that don't exist.

  // Owner submits their CamPay username/password from the "Payment
  // Setup" screen. Encrypts the password before storing it - see
  // server/config/crypto.js. Only the restaurant's own owner can set
  // this (enforced by the WHERE owner_id = ? clause).
  async setCampayCredentials(restaurantId, ownerId, { username, password }) {
    const { encrypt } = require("../config/crypto");
    const encryptedPassword = encrypt(password);

    try {
      const [result] = await pool.query(
        `UPDATE restaurants
         SET campay_username = ?, campay_password_encrypted = ?, campay_configured = 1
         WHERE id = ? AND owner_id = ?`,
        [username, encryptedPassword, restaurantId, ownerId]
      );
      return result.affectedRows > 0;
    } catch (error) {
      throw wrapIfMigrationMissing(error);
    }
  },

  // Cheap check ("can this restaurant accept payment?") that doesn't
  // touch the encrypted password at all - used by checkout to fail fast
  // per-restaurant before even trying to decrypt/authenticate.
  async isCampayConfigured(restaurantId) {
    try {
      const [rows] = await pool.query(
        "SELECT campay_configured FROM restaurants WHERE id = ?",
        [restaurantId]
      );
      return Boolean(rows[0]?.campay_configured);
    } catch (error) {
      if (error.code === "ER_BAD_FIELD_ERROR") return false; // treat as "not configured" rather than crash checkout
      throw error;
    }
  },

  // Decrypts and returns { username, password } for actually calling
  // CamPay on this restaurant's behalf (checkout). Never expose the
  // return value of this function directly in an API response.
  async getCampayCredentials(restaurantId) {
    try {
      const [rows] = await pool.query(
        "SELECT campay_username, campay_password_encrypted, campay_configured FROM restaurants WHERE id = ?",
        [restaurantId]
      );
      const row = rows[0];
      if (!row || !row.campay_configured || !row.campay_username || !row.campay_password_encrypted) {
        return null;
      }

      const { decrypt } = require("../config/crypto");
      return { username: row.campay_username, password: decrypt(row.campay_password_encrypted) };
    } catch (error) {
      if (error.code === "ER_BAD_FIELD_ERROR") return null; // no credentials possible if migration hasn't run
      throw error;
    }
  },

  // Owner-facing status check for the "Payment Setup" screen - confirms
  // whether they've configured CamPay yet, WITHOUT ever returning the
  // password (encrypted or not) or requiring decryption.
  async getCampayStatus(restaurantId, ownerId) {
    try {
      const [rows] = await pool.query(
        "SELECT campay_username, campay_configured FROM restaurants WHERE id = ? AND owner_id = ?",
        [restaurantId, ownerId]
      );
      const row = rows[0];
      if (!row) return null;
      return { configured: Boolean(row.campay_configured), username: row.campay_username || null };
    } catch (error) {
      throw wrapIfMigrationMissing(error);
    }
  },
};

function wrapIfMigrationMissing(error) {
  if (error.code !== "ER_BAD_FIELD_ERROR") return error;
  const migrationError = new Error(
    "Per-restaurant payment setup is not available yet (migrations/003_per_restaurant_campay.sql hasn't been run)."
  );
  migrationError.code = "MIGRATION_NOT_RUN";
  return migrationError;
}

module.exports = Restaurant;
