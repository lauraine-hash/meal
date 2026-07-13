const pool = require("../config/db");
const NotificationModel = require("../model/notificationModel");
const AuthModel = require("../model/authModel");

/* =========================
   CREATE REVIEW
========================= */
const createReview = async (req, res) => {
  try {
    const { restaurant_id, rating, comment } = req.body;
    const user_id = req.user.id;

    const [orders] = await pool.query(
      `
      SELECT *
      FROM orders
      WHERE user_id = ?
      AND restaurant_id = ?
      AND status = 'completed'
      `,
      [user_id, restaurant_id]
    );

    if (orders.length === 0) {
      return res.status(403).json({
        message:
          "You can only review after ordering this restaurant"
      });
    }

    await pool.query(
      `
      INSERT INTO reviews
      (
        restaurant_id,
        user_id,
        rating,
        comment
      )
      VALUES (?, ?, ?, ?)
      `,
      [
        restaurant_id,
        user_id,
        rating,
        comment
      ]
    );

    // Notify the restaurant's owner
    const [restaurantRows] = await pool.query(
      "SELECT name, owner_id FROM restaurants WHERE id = ?",
      [restaurant_id]
    );
    const restaurant = restaurantRows[0];

    if (restaurant) {
      await NotificationModel.createOwnerNotification(
        restaurant.owner_id,
        restaurant_id,
        `New ${rating}\u2605 review on ${restaurant.name}.`,
        "review"
      );
    }

    // Notify every admin
    const allUsers = await AuthModel.getAllUsers();
    const admins = allUsers.filter((u) => u.role === "admin");

    for (const admin of admins) {
      await NotificationModel.createNotification(
        admin.id,
        `New review submitted on ${restaurant ? restaurant.name : "a restaurant"}.`,
        "review"
      );
    }

    res.status(201).json({
      success: true,
      message: "Review added"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

/* =========================
   GET REVIEWS BY RESTAURANT
========================= */
const getReviewsByRestaurant = async (req, res) => {
  try {
    const { restaurantId } = req.params;

    const [reviews] = await pool.query(
      `
      SELECT
        r.id,
        r.rating,
        r.comment,
        r.created_at,
        u.username
      FROM reviews r
      JOIN users u
        ON r.user_id = u.id
      WHERE r.restaurant_id = ?
      ORDER BY r.created_at DESC
      `,
      [restaurantId]
    );

    res.status(200).json(reviews);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

/* =========================
   OWNER REVIEWS
========================= */
const getOwnerReviews = async (req, res) => {
  try {
    const ownerId = req.user.id;

    const [reviews] = await pool.query(
      `
      SELECT
        r.id,
        r.rating,
        r.comment,
        r.created_at,
        u.username,
        rest.name AS restaurant_name
      FROM reviews r
      JOIN users u
        ON r.user_id = u.id
      JOIN restaurants rest
        ON r.restaurant_id = rest.id
      WHERE rest.owner_id = ?
      ORDER BY r.created_at DESC
      `,
      [ownerId]
    );

    res.status(200).json(reviews);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

module.exports = {
  createReview,
  getReviewsByRestaurant,
  getOwnerReviews
};