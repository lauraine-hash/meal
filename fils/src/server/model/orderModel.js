const pool = require("../config/db");

const OrderModel = {
  // Creates an UNPAID order after re-pricing every item server-side from
  // the menus table (never trust prices sent by the client). Returns the
  // new orderId and the authoritative total so the caller can hand that
  // exact amount to CamPay.
  async createPendingOrder(userId, restaurantId, items, delivery) {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const menuIds = items.map((i) => i.menuId);
      const [menus] = await connection.query(
        `SELECT id, price FROM menus WHERE id IN (?) AND restaurant_id = ? AND available = 1`,
        [menuIds, restaurantId]
      );

      if (menus.length !== menuIds.length) {
        throw new Error("One or more items are unavailable or don't belong to this restaurant");
      }

      const priceById = new Map(menus.map((m) => [m.id, Number(m.price)]));
      let total = 0;
      const lineItems = items.map((item) => {
        const price = priceById.get(item.menuId);
        const quantity = Math.max(1, Number(item.quantity) || 1);
        total += price * quantity;
        return { menuId: item.menuId, quantity, price };
      });

      const [orderResult] = await connection.query(
        `INSERT INTO orders
           (user_id, restaurant_id, total_amount, status, payment_status,
            delivery_lat, delivery_lng, delivery_address)
         VALUES (?, ?, ?, 'pending', 'unpaid', ?, ?, ?)`,
        [userId, restaurantId, total, delivery.lat, delivery.lng, delivery.address]
      );

      const orderId = orderResult.insertId;

      for (const line of lineItems) {
        await connection.query(
          "INSERT INTO order_items (order_id, menu_id, quantity, price) VALUES (?, ?, ?, ?)",
          [orderId, line.menuId, line.quantity, line.price]
        );
      }

      await connection.commit();
      return { orderId, total };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  async attachCampayReference(orderId, reference) {
    await pool.query("UPDATE orders SET campay_reference = ? WHERE id = ?", [reference, orderId]);
  },

  // Only transitions unpaid -> paid; returns false if it was already
  // marked paid by the other of webhook/poll racing this call.
  async markOrderPaid(orderId) {
    const [result] = await pool.query(
      "UPDATE orders SET payment_status = 'paid', status = 'accepted' WHERE id = ? AND payment_status = 'unpaid'",
      [orderId]
    );
    return result.affectedRows > 0;
  },

  async markOrderFailed(orderId) {
    const [result] = await pool.query(
      "UPDATE orders SET payment_status = 'failed' WHERE id = ? AND payment_status = 'unpaid'",
      [orderId]
    );
    return result.affectedRows > 0;
  },

  // Joined view used right after a successful payment to build the
  // owner/customer notification & email content in one query.
  async getOrderByCampayReference(reference) {
    const [rows] = await pool.query(
      `SELECT o.*, r.name AS restaurant_name, r.owner_id,
              u.username, u.email
       FROM orders o
       JOIN restaurants r ON o.restaurant_id = r.id
       JOIN users u ON o.user_id = u.id
       WHERE o.campay_reference = ?`,
      [reference]
    );
    return rows[0] || null;
  },

  // Customer's own order history - only ever paid orders (unpaid/abandoned
  // checkouts shouldn't clutter "My Orders")
  async getOrdersByUser(userId) {
    const [rows] = await pool.query(
      `SELECT o.*, r.name AS restaurant_name, r.image AS restaurant_image
       FROM orders o
       JOIN restaurants r ON o.restaurant_id = r.id
       WHERE o.user_id = ? AND o.payment_status = 'paid'
       ORDER BY o.created_at DESC`,
      [userId]
    );
    return rows;
  },

  async getOrdersByOwner(ownerId) {
    const [rows] = await pool.query(
      `SELECT o.*, r.name AS restaurant_name, u.username AS customer_name, u.phone AS customer_phone
       FROM orders o
       JOIN restaurants r ON o.restaurant_id = r.id
       JOIN users u ON o.user_id = u.id
       WHERE r.owner_id = ? AND o.payment_status = 'paid'
       ORDER BY o.created_at DESC`,
      [ownerId]
    );
    return rows;
  },

  async getAllPaidOrders() {
    const [rows] = await pool.query(
      `SELECT o.*, r.name AS restaurant_name, u.username
       FROM orders o
       JOIN restaurants r ON o.restaurant_id = r.id
       JOIN users u ON o.user_id = u.id
       WHERE o.payment_status = 'paid'
       ORDER BY o.created_at DESC`
    );
    return rows;
  },

  // One row per restaurant with an unsettled balance (paid orders not
  // yet marked settled), plus enough owner contact info to pay them out.
  async getSettlementSummary() {
    const [rows] = await pool.query(
      `SELECT r.id AS restaurant_id, r.name AS restaurant_name,
              u.username AS owner_username, u.email AS owner_email, u.phone AS owner_phone,
              COUNT(o.id) AS unsettled_order_count,
              COALESCE(SUM(o.total_amount), 0) AS unsettled_total
       FROM orders o
       JOIN restaurants r ON o.restaurant_id = r.id
       JOIN users u ON r.owner_id = u.id
       WHERE o.payment_status = 'paid' AND o.settled_at IS NULL
       GROUP BY r.id, r.name, u.username, u.email, u.phone
       HAVING unsettled_order_count > 0
       ORDER BY unsettled_total DESC`
    );
    return rows;
  },

  async getUnsettledOrdersForRestaurant(restaurantId) {
    const [rows] = await pool.query(
      `SELECT o.*, u.username
       FROM orders o
       JOIN users u ON o.user_id = u.id
       WHERE o.restaurant_id = ? AND o.payment_status = 'paid' AND o.settled_at IS NULL
       ORDER BY o.created_at DESC`,
      [restaurantId]
    );
    return rows;
  },

  async markRestaurantOrdersSettled(restaurantId) {
    const [result] = await pool.query(
      "UPDATE orders SET settled_at = NOW() WHERE restaurant_id = ? AND payment_status = 'paid' AND settled_at IS NULL",
      [restaurantId]
    );
    return result.affectedRows;
  },

  // Owner marks their own order "completed" - starts the 2-hour dispute
  // window before automatic payout becomes eligible. Ownership is
  // enforced the same way as updateOrderStatus (join on restaurants.owner_id).
  //
  // Falls back to a plain status update (no dispute window, no auto-payout
  // tracking) if migrations/001_auto_payout.sql hasn't been run yet -
  // "mark as completed" is a normal everyday action for owners and
  // shouldn't break just because the optional auto-payout feature isn't
  // set up. Remove this fallback once you've run the migration for good.
  async markOrderCompleted(orderId, ownerId) {
    try {
      const [result] = await pool.query(
        `UPDATE orders o
         JOIN restaurants r ON o.restaurant_id = r.id
         SET o.status = 'completed', o.completed_at = NOW()
         WHERE o.id = ? AND r.owner_id = ? AND o.status != 'completed'`,
        [orderId, ownerId]
      );
      return result.affectedRows > 0;
    } catch (error) {
      if (error.code !== "ER_BAD_FIELD_ERROR") throw error;

      const [result] = await pool.query(
        `UPDATE orders o
         JOIN restaurants r ON o.restaurant_id = r.id
         SET o.status = 'completed'
         WHERE o.id = ? AND r.owner_id = ? AND o.status != 'completed'`,
        [orderId, ownerId]
      );
      return result.affectedRows > 0;
    }
  },

  // Customer confirms THEIR OWN order was actually received - the missing
  // half of order tracking. Before this, "completed" only ever meant "the
  // owner says so"; this lets the person who actually got the food be the
  // one who closes the loop. Only works while the order is "delivering"
  // (can't confirm something that was never dispatched, and can't
  // re-confirm something already completed/cancelled).
  //
  // Falls back to a plain status update (no confirmed-by/confirmed-at
  // audit trail) if migrations/2026_07_add_delivery_confirmation.sql
  // hasn't been run yet - same graceful-degradation pattern used
  // elsewhere in this file, so this never breaks just because the
  // optional columns aren't there.
  async confirmDelivery(orderId, userId) {
    try {
      const [result] = await pool.query(
        `UPDATE orders
         SET status = 'completed', completed_at = NOW(),
             delivery_confirmed_at = NOW(), delivery_confirmed_by = 'customer'
         WHERE id = ? AND user_id = ? AND status = 'delivering'`,
        [orderId, userId]
      );
      return result.affectedRows > 0;
    } catch (error) {
      if (error.code !== "ER_BAD_FIELD_ERROR") throw error;

      const [result] = await pool.query(
        `UPDATE orders
         SET status = 'completed'
         WHERE id = ? AND user_id = ? AND status = 'delivering'`,
        [orderId, userId]
      );
      return result.affectedRows > 0;
    }
  },

  // Customer reports a problem with their own order, any time before it's
  // been paid out. This permanently blocks automatic payout for this
  // order (payout_status = 'disputed') - resolving it is a manual step
  // for the admin (refund, talk to the owner, etc.), not automated.
  //
  // Throws a clear MIGRATION_NOT_RUN error (caught by the controller) if
  // migrations/001_auto_payout.sql hasn't been run yet - unlike
  // markOrderCompleted there's no sensible fallback for "report a
  // problem" without the payout_status column to actually record it in.
  async reportOrderProblem(orderId, userId, reason) {
    try {
      const [result] = await pool.query(
        `UPDATE orders
         SET payout_status = 'disputed', disputed_at = NOW(), dispute_reason = ?
         WHERE id = ? AND user_id = ? AND payout_status IN ('none', 'failed')`,
        [reason, orderId, userId]
      );
      return result.affectedRows > 0;
    } catch (error) {
      if (error.code === "ER_BAD_FIELD_ERROR") {
        const migrationError = new Error("Automatic payout feature is not set up yet (migration not run).");
        migrationError.code = "MIGRATION_NOT_RUN";
        throw migrationError;
      }
      throw error;
    }
  },

  // Orders eligible for automatic payout right now: completed more than
  // `dispute_window_hours` ago, never disputed, not already paid or
  // in-flight. Used by the payout cron job.
  async getOrdersReadyForPayout(disputeWindowHours = 2) {
    const [rows] = await pool.query(
      `SELECT o.id, o.total_amount, o.restaurant_id, r.name AS restaurant_name,
              r.owner_id, u.phone AS owner_phone, u.username AS owner_username
       FROM orders o
       JOIN restaurants r ON o.restaurant_id = r.id
       JOIN users u ON r.owner_id = u.id
       WHERE o.status = 'completed'
       AND o.payment_status = 'paid'
       AND o.payout_status = 'none'
       AND o.completed_at IS NOT NULL
       AND o.completed_at <= DATE_SUB(NOW(), INTERVAL ? HOUR)`,
      [disputeWindowHours]
    );
    return rows;
  },

  // Claims an order for payout processing. Only transitions 'none' ->
  // 'processing', and only if we're the one setting it - this is the
  // guard against double-paying if the cron job overlaps itself or
  // crashes mid-run: whoever gets this UPDATE's affectedRows=1 owns the
  // payout attempt, everyone else backs off.
  async claimOrderForPayout(orderId) {
    const [result] = await pool.query(
      "UPDATE orders SET payout_status = 'processing' WHERE id = ? AND payout_status = 'none'",
      [orderId]
    );
    return result.affectedRows > 0;
  },

  async markPayoutSucceeded(orderId, reference) {
    await pool.query(
      "UPDATE orders SET payout_status = 'paid_out', payout_reference = ?, settled_at = NOW() WHERE id = ?",
      [reference, orderId]
    );
  },

  // Reverts to 'none' (not 'failed') on transient errors so the next
  // cron run retries automatically; use markPayoutFailed for errors that
  // need a human to look at before retrying (e.g. bad phone number).
  async releaseOrderPayoutClaim(orderId) {
    await pool.query(
      "UPDATE orders SET payout_status = 'none' WHERE id = ? AND payout_status = 'processing'",
      [orderId]
    );
  },

  async markPayoutFailed(orderId, reason) {
    await pool.query(
      "UPDATE orders SET payout_status = 'failed', payout_failure_reason = ? WHERE id = ?",
      [reason, orderId]
    );
  },

  // Owner-facing view of their own money: unsettled total across every
  // restaurant they own, plus when they were last paid out, so they can
  // see exactly what they're owed without asking the admin.
  async getOwnerBalance(ownerId) {
    const [[unsettled]] = await pool.query(
      `SELECT COUNT(o.id) AS unsettledOrderCount,
              COALESCE(SUM(o.total_amount), 0) AS unsettledTotal
       FROM orders o
       JOIN restaurants r ON o.restaurant_id = r.id
       WHERE r.owner_id = ? AND o.payment_status = 'paid' AND o.settled_at IS NULL`,
      [ownerId]
    );

    let disputedOrderCount = 0;
    try {
      const [[disputed]] = await pool.query(
        `SELECT COUNT(o.id) AS disputedOrderCount
         FROM orders o
         JOIN restaurants r ON o.restaurant_id = r.id
         WHERE r.owner_id = ? AND o.payout_status = 'disputed' AND o.settled_at IS NULL`,
        [ownerId]
      );
      disputedOrderCount = disputed.disputedOrderCount;
    } catch (error) {
      // migrations/001_auto_payout.sql not run yet - disputes simply
      // don't exist as a concept yet, so 0 is the correct/honest answer.
      if (error.code !== "ER_BAD_FIELD_ERROR") throw error;
    }

    const [[lastPayout]] = await pool.query(
      `SELECT MAX(o.settled_at) AS lastSettledAt
       FROM orders o
       JOIN restaurants r ON o.restaurant_id = r.id
       WHERE r.owner_id = ? AND o.settled_at IS NOT NULL`,
      [ownerId]
    );

    const [perRestaurant] = await pool.query(
      `SELECT r.id AS restaurantId, r.name AS restaurantName,
              COUNT(o.id) AS unsettledOrderCount,
              COALESCE(SUM(o.total_amount), 0) AS unsettledTotal
       FROM orders o
       JOIN restaurants r ON o.restaurant_id = r.id
       WHERE r.owner_id = ? AND o.payment_status = 'paid' AND o.settled_at IS NULL
       GROUP BY r.id, r.name
       HAVING unsettledOrderCount > 0
       ORDER BY unsettledTotal DESC`,
      [ownerId]
    );

    return {
      unsettledTotal: Number(unsettled.unsettledTotal),
      unsettledOrderCount: unsettled.unsettledOrderCount,
      disputedOrderCount,
      lastSettledAt: lastPayout.lastSettledAt,
      perRestaurant,
    };
  },

  async getOrderItems(orderId) {
    const [rows] = await pool.query(
      `SELECT oi.*, m.name AS menu_name
       FROM order_items oi
       JOIN menus m ON oi.menu_id = m.id
       WHERE oi.order_id = ?`,
      [orderId]
    );
    return rows;
  },

  // Access check shared by getOrderItems/getOrderReceipt: the customer
  // who placed it, the owner of that restaurant, or any admin.
  async getOrderForViewer(orderId, userId, role) {
    const [rows] = await pool.query(
      `SELECT o.*, r.name AS restaurant_name, r.owner_id, u.username, u.email
       FROM orders o
       JOIN restaurants r ON o.restaurant_id = r.id
       JOIN users u ON o.user_id = u.id
       WHERE o.id = ?`,
      [orderId]
    );

    const order = rows[0];
    if (!order) return null;

    const isOwnerOfOrder = Number(order.user_id) === Number(userId);
    const isRestaurantOwner = Number(order.owner_id) === Number(userId);
    const isAdmin = role === "admin";

    if (!isOwnerOfOrder && !isRestaurantOwner && !isAdmin) return null;

    return order;
  },

  // Only the owning restaurant's owner can update status (checked via the join)
  // estimatedDeliveryMinutes is only meaningful when status is "accepted"
  // (the owner setting a real estimate at the moment they take the
  // order) - optional for every other status change. Falls back to a
  // plain status update if migrations/004_estimated_delivery_time.sql
  // hasn't been run yet, same graceful-degradation pattern used
  // elsewhere in this file.
  async updateOrderStatus(orderId, ownerId, status, estimatedDeliveryMinutes) {
    if (estimatedDeliveryMinutes != null) {
      try {
        const [result] = await pool.query(
          `UPDATE orders o
           JOIN restaurants r ON o.restaurant_id = r.id
           SET o.status = ?, o.estimated_delivery_minutes = ?
           WHERE o.id = ? AND r.owner_id = ?`,
          [status, estimatedDeliveryMinutes, orderId, ownerId]
        );
        return result.affectedRows > 0;
      } catch (error) {
        if (error.code !== "ER_BAD_FIELD_ERROR") throw error;
        // fall through to the plain update below
      }
    }

    const [result] = await pool.query(
      `UPDATE orders o
       JOIN restaurants r ON o.restaurant_id = r.id
       SET o.status = ?
       WHERE o.id = ? AND r.owner_id = ?`,
      [status, orderId, ownerId]
    );
    return result.affectedRows > 0;
  },
};

module.exports = OrderModel;
