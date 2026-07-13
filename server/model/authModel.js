const pool = require("../config/db");

const PROFILE_COLUMNS_BASE = `
  id, username, email, phone, role, status, created_at,
  ai_subscribed, ai_subscription_expires_at,
  owner_subscribed, owner_subscription_expires_at,
  reminders_enabled, breakfast_time, lunch_time, dinner_time
`;

const PROFILE_COLUMNS_EXTENDED = `
  ${PROFILE_COLUMNS_BASE},
  preferred_language,
  recommendation_notifications_enabled,
  email_notifications_enabled,
  location_country,
  location_region,
  location_city,
  age,
  gender,
  height_cm,
  weight_kg,
  activity_level,
  diet_type,
  allergies,
  intolerances,
  medical_conditions,
  deficiencies,
  nutrition_goal,
  budget_level,
  food_preferences,
  disliked_foods
`;

const AuthModel = {
  // ---- basic auth ----
  async findUserByEmail(email) {
    const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
    return rows[0] || null;
  },

  async createUser({ username, email, password, phone, role = "client" }) {
    const [result] = await pool.query(
      "INSERT INTO users (username, email, password, phone, role) VALUES (?, ?, ?, ?, ?)",
      [username, email, password, phone || "", role]
    );
    return result.insertId;
  },

  // ---- admin ----
  async getAllUsers() {
    const [rows] = await pool.query(
      "SELECT id, username, email, phone, role, status, created_at FROM users ORDER BY created_at DESC"
    );
    return rows;
  },

  async updateUserRole(userId, role) {
    const [result] = await pool.query("UPDATE users SET role = ? WHERE id = ?", [role, userId]);
    return result.affectedRows > 0;
  },

  async updateUserStatus(userId, status) {
    const [result] = await pool.query("UPDATE users SET status = ? WHERE id = ?", [status, userId]);
    return result.affectedRows > 0;
  },

  // ---- profile ----
  async getProfile(userId) {
    try {
      const [rows] = await pool.query(
        `SELECT ${PROFILE_COLUMNS_EXTENDED} FROM users WHERE id = ?`,
        [userId]
      );
      return rows[0] || null;
    } catch (error) {
      if (error.code !== "ER_BAD_FIELD_ERROR") throw error;
      const [rows] = await pool.query(
        `SELECT ${PROFILE_COLUMNS_BASE} FROM users WHERE id = ?`,
        [userId]
      );
      return rows[0] || null;
    }
  },

  async updateProfile(userId, profile) {
    const {
      username,
      email,
      phone,
      preferred_language,
      recommendation_notifications_enabled,
      email_notifications_enabled,
      location_country,
      location_region,
      location_city,
      age,
      gender,
      height_cm,
      weight_kg,
      activity_level,
      diet_type,
      allergies,
      intolerances,
      medical_conditions,
      deficiencies,
      nutrition_goal,
      budget_level,
      food_preferences,
      disliked_foods,
    } = profile;

    try {
      const [result] = await pool.query(
        `UPDATE users
         SET username = ?,
             email = ?,
             phone = ?,
             preferred_language = ?,
             recommendation_notifications_enabled = ?,
             email_notifications_enabled = ?,
             location_country = ?,
             location_region = ?,
             location_city = ?,
             age = ?,
             gender = ?,
             height_cm = ?,
             weight_kg = ?,
             activity_level = ?,
             diet_type = ?,
             allergies = ?,
             intolerances = ?,
             medical_conditions = ?,
             deficiencies = ?,
             nutrition_goal = ?,
             budget_level = ?,
             food_preferences = ?,
             disliked_foods = ?
         WHERE id = ?`,
        [
          username,
          email,
          phone || "",
          preferred_language || null,
          recommendation_notifications_enabled == null ? 1 : recommendation_notifications_enabled ? 1 : 0,
          email_notifications_enabled == null ? 1 : email_notifications_enabled ? 1 : 0,
          location_country || null,
          location_region || null,
          location_city || null,
          age || null,
          gender || null,
          height_cm || null,
          weight_kg || null,
          activity_level || null,
          diet_type || null,
          allergies || null,
          intolerances || null,
          medical_conditions || null,
          deficiencies || null,
          nutrition_goal || null,
          budget_level || null,
          food_preferences || null,
          disliked_foods || null,
          userId,
        ]
      );
      return result.affectedRows > 0;
    } catch (error) {
      if (error.code !== "ER_BAD_FIELD_ERROR") throw error;

      const [result] = await pool.query(
        "UPDATE users SET username = ?, email = ?, phone = ? WHERE id = ?",
        [username, email, phone || "", userId]
      );
      return result.affectedRows > 0;
    }
  },

  // ---- reminders ----
  async getReminderPreferences(userId) {
    try {
      const [rows] = await pool.query(
        `SELECT reminders_enabled, breakfast_time, lunch_time, dinner_time,
                recommendation_notifications_enabled, email_notifications_enabled,
                preferred_language, diet_type, nutrition_goal, food_preferences
         FROM users WHERE id = ?`,
        [userId]
      );
      return rows[0] || null;
    } catch (error) {
      if (error.code !== "ER_BAD_FIELD_ERROR") throw error;
      const [rows] = await pool.query(
        "SELECT reminders_enabled, breakfast_time, lunch_time, dinner_time FROM users WHERE id = ?",
        [userId]
      );
      return rows[0] || null;
    }
  },

  async updateReminderPreferences(userId, { enabled, breakfast_time, lunch_time, dinner_time, recommendation_notifications_enabled, email_notifications_enabled }) {
    try {
      const [result] = await pool.query(
        `UPDATE users
         SET reminders_enabled = ?,
             breakfast_time = ?,
             lunch_time = ?,
             dinner_time = ?,
             recommendation_notifications_enabled = ?,
             email_notifications_enabled = ?
         WHERE id = ?`,
        [
          enabled ? 1 : 0,
          breakfast_time || null,
          lunch_time || null,
          dinner_time || null,
          recommendation_notifications_enabled == null ? 1 : recommendation_notifications_enabled ? 1 : 0,
          email_notifications_enabled == null ? 1 : email_notifications_enabled ? 1 : 0,
          userId,
        ]
      );
      return result.affectedRows > 0;
    } catch (error) {
      if (error.code !== "ER_BAD_FIELD_ERROR") throw error;

      const [result] = await pool.query(
        `UPDATE users
         SET reminders_enabled = ?, breakfast_time = ?, lunch_time = ?, dinner_time = ?
         WHERE id = ?`,
        [enabled ? 1 : 0, breakfast_time || null, lunch_time || null, dinner_time || null, userId]
      );
      return result.affectedRows > 0;
    }
  },

  async getUsersForMealReminder(column, currentHHMM) {
    // column is one of breakfast_time / lunch_time / dinner_time - validated
    // by the caller (reminderCron.js), never comes from user input.
    const allowedColumns = ["breakfast_time", "lunch_time", "dinner_time"];
    if (!allowedColumns.includes(column)) return [];

    try {
      const [rows] = await pool.query(
        `SELECT id, username, email,
                preferred_language,
                recommendation_notifications_enabled,
                email_notifications_enabled,
                location_country,
                location_region,
                location_city,
                diet_type,
                allergies,
                intolerances,
                medical_conditions,
                deficiencies,
                nutrition_goal,
                budget_level,
                food_preferences,
                disliked_foods
         FROM users
         WHERE reminders_enabled = 1
         AND COALESCE(recommendation_notifications_enabled, 1) = 1
         AND TIME_FORMAT(${column}, '%H:%i') = ?`,
        [currentHHMM]
      );
      return rows;
    } catch (error) {
      if (error.code !== "ER_BAD_FIELD_ERROR") throw error;
      const [rows] = await pool.query(
        `SELECT id, username, email FROM users
         WHERE reminders_enabled = 1
         AND TIME_FORMAT(${column}, '%H:%i') = ?`,
        [currentHHMM]
      );
      return rows;
    }
  },

  // ---- AI subscription ----
  async isAiSubscribed(userId) {
    const [rows] = await pool.query(
      "SELECT ai_subscribed, ai_subscription_expires_at FROM users WHERE id = ?",
      [userId]
    );
    const user = rows[0];
    if (!user || !user.ai_subscribed) return false;
    if (!user.ai_subscription_expires_at) return false;
    return new Date(user.ai_subscription_expires_at) > new Date();
  },

  async getAiSubscriptionInfo(userId) {
    const [rows] = await pool.query(
      "SELECT ai_subscribed, ai_subscription_expires_at FROM users WHERE id = ?",
      [userId]
    );
    return rows[0] || null;
  },

  async setAiSubscription(userId, { phone, expiresAt }) {
    await pool.query(
      `UPDATE users
       SET ai_subscribed = 1, ai_subscribed_at = NOW(),
           ai_subscription_expires_at = ?, ai_subscription_phone = ?
       WHERE id = ?`,
      [expiresAt, phone || null, userId]
    );
  },

  async getAiSubscriptionsDueForRenewal(daysAhead = 1) {
    const [rows] = await pool.query(
      `SELECT id, username, email, phone FROM users
       WHERE ai_subscribed = 1
       AND ai_subscription_expires_at IS NOT NULL
       AND ai_subscription_expires_at <= DATE_ADD(NOW(), INTERVAL ? DAY)
       AND ai_subscription_expires_at > NOW()`,
      [daysAhead]
    );
    return rows;
  },

  // Free-question usage lives on the user row (not the chat history table)
  // so that clearing chat can never reset a user's free-question count.
  async getAiFreeQuestionsUsed(userId) {
    const [rows] = await pool.query(
      "SELECT ai_free_questions_used FROM users WHERE id = ?",
      [userId]
    );
    return rows[0]?.ai_free_questions_used || 0;
  },

  async incrementAiFreeQuestionsUsed(userId) {
    await pool.query(
      "UPDATE users SET ai_free_questions_used = ai_free_questions_used + 1 WHERE id = ?",
      [userId]
    );
  },

  // ---- Owner subscription ----
  async isOwnerSubscribed(userId) {
    const [rows] = await pool.query(
      "SELECT owner_subscribed, owner_subscription_expires_at FROM users WHERE id = ?",
      [userId]
    );
    const user = rows[0];
    if (!user || !user.owner_subscribed) return false;
    if (!user.owner_subscription_expires_at) return false;
    return new Date(user.owner_subscription_expires_at) > new Date();
  },

  // 3-day grace period after expiry before owner features actually lock
  async isOwnerInGracePeriod(userId) {
    const [rows] = await pool.query(
      "SELECT owner_subscribed, owner_subscription_expires_at FROM users WHERE id = ?",
      [userId]
    );
    const user = rows[0];
    if (!user || !user.owner_subscription_expires_at) return false;

    const expires = new Date(user.owner_subscription_expires_at);
    const graceEnd = new Date(expires.getTime() + 3 * 24 * 60 * 60 * 1000);
    const now = new Date();
    return now > expires && now <= graceEnd;
  },

  async getOwnerSubscriptionInfo(userId) {
    const [rows] = await pool.query(
      "SELECT owner_subscribed, owner_subscription_expires_at FROM users WHERE id = ?",
      [userId]
    );
    return rows[0] || null;
  },

  async setOwnerSubscription(userId, { phone, expiresAt }) {
    await pool.query(
      `UPDATE users
       SET owner_subscribed = 1,
           owner_subscription_expires_at = ?, owner_subscription_phone = ?
       WHERE id = ?`,
      [expiresAt, phone || null, userId]
    );
  },

  async getOwnerSubscriptionsDueForRenewal(daysAhead = 1) {
    const [rows] = await pool.query(
      `SELECT id, username, email, phone FROM users
       WHERE owner_subscribed = 1
       AND owner_subscription_expires_at IS NOT NULL
       AND owner_subscription_expires_at <= DATE_ADD(NOW(), INTERVAL ? DAY)
       AND owner_subscription_expires_at > NOW()`,
      [daysAhead]
    );
    return rows;
  },

  // ---- shared subscription-expiry digest (used by reminderCron) ----
  async getSubscriptionsExpiringSoon(daysAhead = 3) {
    const [aiRows] = await pool.query(
      `SELECT id, username, email, ai_subscription_expires_at AS expires_at, 'ai' AS purpose
       FROM users
       WHERE ai_subscribed = 1
       AND ai_subscription_expires_at IS NOT NULL
       AND ai_subscription_expires_at <= DATE_ADD(NOW(), INTERVAL ? DAY)
       AND ai_subscription_expires_at > NOW()`,
      [daysAhead]
    );

    const [ownerRows] = await pool.query(
      `SELECT id, username, email, owner_subscription_expires_at AS expires_at, 'owner' AS purpose
       FROM users
       WHERE owner_subscribed = 1
       AND owner_subscription_expires_at IS NOT NULL
       AND owner_subscription_expires_at <= DATE_ADD(NOW(), INTERVAL ? DAY)
       AND owner_subscription_expires_at > NOW()`,
      [daysAhead]
    );

    return [...aiRows, ...ownerRows];
  },
};

module.exports = AuthModel;
