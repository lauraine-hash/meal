const OrderModel = require("../model/orderModel");
const { streamOrderReceiptPDF } = require("../utils/receiptPdf");

const orderController = {
  // GET /api/orders/me - only ever shows PAID orders
  async getMyOrders(req, res) {
    try {
      const orders = await OrderModel.getOrdersByUser(req.user.id);
      return res.status(200).json({ success: true, data: orders });
    } catch (error) {
      console.error("Get my orders error:", error);
      return res.status(500).json({ success: false, message: "Failed to fetch orders" });
    }
  },

  // GET /api/orders/owner - only ever shows PAID orders
  async getOwnerOrders(req, res) {
    try {
      const orders = await OrderModel.getOrdersByOwner(req.user.id);
      return res.status(200).json({ success: true, data: orders });
    } catch (error) {
      console.error("Get owner orders error:", error);
      return res.status(500).json({ success: false, message: "Failed to fetch orders" });
    }
  },

  // GET /api/orders/owner/balance
  // Owner's own view of what they're currently owed - unsettled total,
  // per-restaurant breakdown, and when they were last paid. This is the
  // transparency piece: owners can see exactly what's owed without
  // having to ask the admin or just trust a black box.
  async getOwnerBalance(req, res) {
    try {
      const balance = await OrderModel.getOwnerBalance(req.user.id);
      const campay = require("../config/campay");
      return res.status(200).json({ success: true, data: { ...balance, isCampaySimulated: campay.isSimulated } });
    } catch (error) {
      console.error("Get owner balance error:", error);
      return res.status(500).json({ success: false, message: "Failed to fetch balance" });
    }
  },

  // GET /api/orders/admin - admin sees every paid order platform-wide
  async getAllOrdersAdmin(req, res) {
    try {
      const orders = await OrderModel.getAllPaidOrders();
      return res.status(200).json({ success: true, data: orders });
    } catch (error) {
      console.error("Get all orders error:", error);
      return res.status(500).json({ success: false, message: "Failed to fetch orders" });
    }
  },

  // GET /api/orders/admin/settlement
  // One row per restaurant: how much is currently owed (paid orders
  // that haven't been marked settled yet) and the owner's contact info
  // for paying them out manually.
  async getSettlementSummary(req, res) {
    try {
      const summary = await OrderModel.getSettlementSummary();
      return res.status(200).json({ success: true, data: summary });
    } catch (error) {
      console.error("Get settlement summary error:", error);
      return res.status(500).json({ success: false, message: "Failed to fetch settlement summary" });
    }
  },

  // GET /api/orders/admin/settlement/:restaurantId - the unsettled
  // orders behind one settlement summary row
  async getUnsettledOrdersForRestaurant(req, res) {
    try {
      const orders = await OrderModel.getUnsettledOrdersForRestaurant(req.params.restaurantId);
      return res.status(200).json({ success: true, data: orders });
    } catch (error) {
      console.error("Get unsettled orders error:", error);
      return res.status(500).json({ success: false, message: "Failed to fetch orders" });
    }
  },

  // POST /api/orders/admin/settlement/:restaurantId/settle
  // Marks every currently-unsettled paid order for this restaurant as
  // settled - call this once you've actually paid the owner their
  // share for this batch (Mobile Money, bank transfer, cash, etc.)
  async settleRestaurantOrders(req, res) {
    try {
      const count = await OrderModel.markRestaurantOrdersSettled(req.params.restaurantId);
      return res.status(200).json({
        success: true,
        message: `Marked ${count} order(s) as settled.`,
        data: { settledCount: count },
      });
    } catch (error) {
      console.error("Settle restaurant orders error:", error);
      return res.status(500).json({ success: false, message: "Failed to mark orders settled" });
    }
  },

  // GET /api/orders/:id/items
  async getOrderItems(req, res) {
    try {
      const { id } = req.params;

      const order = await OrderModel.getOrderForViewer(id, req.user.id, req.user.role);

      if (!order) {
        return res.status(404).json({ success: false, message: "Order not found" });
      }

      const items = await OrderModel.getOrderItems(id);
      return res.status(200).json({ success: true, data: { order, items } });
    } catch (error) {
      console.error("Get order items error:", error);
      return res.status(500).json({ success: false, message: "Failed to fetch order items" });
    }
  },

  // GET /api/orders/:id/receipt  - streams a downloadable PDF receipt.
  // Reuses the same access check as getOrderItems (customer who placed
  // it, the restaurant's owner, or an admin) and only ever serves a
  // receipt for a PAID order - an unpaid/pending order has nothing to
  // receipt yet.
  async getOrderReceipt(req, res) {
    try {
      const { id } = req.params;

      const order = await OrderModel.getOrderForViewer(id, req.user.id, req.user.role);

      if (!order) {
        return res.status(404).json({ success: false, message: "Order not found" });
      }

      if (order.payment_status !== "paid") {
        return res.status(400).json({
          success: false,
          message: "A receipt is only available once the order has been paid.",
        });
      }

      const items = await OrderModel.getOrderItems(id);

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="receipt-order-${id}.pdf"`);

      streamOrderReceiptPDF(order, items, res);
    } catch (error) {
      console.error("Get order receipt error:", error);
      return res.status(500).json({ success: false, message: "Failed to generate receipt" });
    }
  },

  // PUT /api/orders/:id/status   { status, estimatedDeliveryMinutes? }
  // estimatedDeliveryMinutes is meant to be provided when status is
  // "accepted" - a real, owner-given estimate (no fake auto-generated
  // ETA, since there's no real courier tracking yet).
  async updateOrderStatus(req, res) {
    try {
      const { id } = req.params;
      const { status, estimatedDeliveryMinutes } = req.body;

      const allowed = ["pending", "accepted", "preparing", "delivering", "completed", "cancelled"];

      if (!allowed.includes(status)) {
        return res.status(400).json({ success: false, message: "Invalid status" });
      }

      if (status === "accepted" && estimatedDeliveryMinutes != null) {
        const minutes = Number(estimatedDeliveryMinutes);
        if (!Number.isFinite(minutes) || minutes <= 0 || minutes > 300) {
          return res.status(400).json({
            success: false,
            message: "Estimated delivery time must be a number of minutes between 1 and 300.",
          });
        }
      }

      // "completed" is special: it also stamps completed_at, which starts
      // the dispute window before automatic payout can happen. Every
      // other status is just a status - no payout implications.
      const updated =
        status === "completed"
          ? await OrderModel.markOrderCompleted(id, req.user.id)
          : await OrderModel.updateOrderStatus(id, req.user.id, status, estimatedDeliveryMinutes);

      if (!updated) {
        return res.status(404).json({
          success: false,
          message: "Order not found, you don't own this restaurant, or it's already completed",
        });
      }

      const NotificationModel = require("../model/notificationModel");
      const { sendMail } = require("../config/mailer");
      const order = await OrderModel.getOrderForViewer(id, req.user.id, req.user.role);

      if (order) {
        const STATUS_MESSAGES = {
          accepted: estimatedDeliveryMinutes
            ? `Good news - ${order.restaurant_name} accepted your order #${id}! Estimated delivery: about ${estimatedDeliveryMinutes} minutes.`
            : `Good news - ${order.restaurant_name} accepted your order #${id} and will start preparing it shortly.`,
          preparing: `${order.restaurant_name} is now preparing your order #${id}.`,
          delivering: `Your order #${id} from ${order.restaurant_name} is on its way!`,
          completed: `Your order #${id} is complete! If there's a problem, you can report it from "My Orders" within the next 2 hours.`,
          cancelled: `Your order #${id} from ${order.restaurant_name} was cancelled.`,
        };

        const message = STATUS_MESSAGES[status] || `Your order #${id} status changed to "${status}".`;
        await NotificationModel.createNotification(order.user_id, message, "order");

        // Email too for the moments a customer most wants to know about
        // even if they're not currently in the app: acceptance (with the
        // real ETA), dispatch, and completion.
        const EMAIL_SUBJECTS = {
          accepted: `Your order was accepted - ${order.restaurant_name}`,
          delivering: `Your order is on its way - ${order.restaurant_name}`,
          completed: `Your order is complete - ${order.restaurant_name}`,
        };

        if (EMAIL_SUBJECTS[status] && order.email) {
          await sendMail({
            to: order.email,
            subject: EMAIL_SUBJECTS[status],
            html: `
              <p>Hi ${order.username || "there"},</p>
              <p>${message}</p>
              <p>Order <strong>#${id}</strong> - ${order.restaurant_name}</p>
            `,
          });
        }
      }

      return res.status(200).json({ success: true, message: "Order status updated" });
    } catch (error) {
      console.error("Update order status error:", error);
      return res.status(500).json({ success: false, message: "Failed to update order status" });
    }
  },

  // POST /api/orders/:id/confirm-delivery
  // The customer's side of order tracking: only the person who placed the
  // order can tap "I received my order", and only while it's "delivering" -
  // this is what actually tells the system (and the restaurant) the order
  // was delivered, instead of just trusting whatever the owner last set.
  // Notifies both sides and emails the customer a receipt-style confirmation.
  async confirmDelivery(req, res) {
    try {
      const { id } = req.params;

      const confirmed = await OrderModel.confirmDelivery(id, req.user.id);

      if (!confirmed) {
        return res.status(400).json({
          success: false,
          message:
            "This order can't be confirmed right now - it may not be out for delivery, may already be marked received, or doesn't belong to you.",
        });
      }

      const NotificationModel = require("../model/notificationModel");
      const { sendMail } = require("../config/mailer");
      const order = await OrderModel.getOrderForViewer(id, req.user.id, req.user.role);

      if (order) {
        // Let the customer know it's on record...
        await NotificationModel.createNotification(
          order.user_id,
          `You confirmed you received order #${id} from ${order.restaurant_name}. Enjoy your meal!`,
          "order"
        );

        // ...and tell the restaurant their delivery was confirmed, so they
        // aren't left guessing whether the food actually arrived.
        await NotificationModel.createOwnerNotification(
          order.owner_id,
          order.restaurant_id,
          `Order #${id} was confirmed as delivered by the customer.`,
          "order"
        );

        if (order.email) {
          await sendMail({
            to: order.email,
            subject: `Order received - ${order.restaurant_name}`,
            html: `
              <p>Hi ${order.username || "there"},</p>
              <p>Thanks for confirming - we've marked order <strong>#${id}</strong> from
              ${order.restaurant_name} as <strong>delivered</strong>.</p>
              <p>If anything was wrong with it, you have 2 hours from now to report a
              problem from "My Orders" before the restaurant is paid out.</p>
            `,
          });
        }
      }

      return res.status(200).json({
        success: true,
        message: "Thanks for confirming - order marked as delivered.",
      });
    } catch (error) {
      console.error("Confirm delivery error:", error);
      return res.status(500).json({ success: false, message: "Failed to confirm delivery" });
    }
  },

  // POST /api/orders/:id/report-problem   { reason }
  // Customer-facing: blocks automatic payout for this order permanently
  // (payout_status -> 'disputed'). Only works before the order has
  // already been paid out or while a previous report is still pending -
  // once payout_status is 'paid_out' or 'disputed', this is a no-op from
  // the customer's side; resolving it further is a manual admin matter.
  async reportOrderProblem(req, res) {
    try {
      const { id } = req.params;
      const { reason } = req.body;

      if (!reason || !reason.trim()) {
        return res.status(400).json({ success: false, message: "Please describe the problem." });
      }

      const flagged = await OrderModel.reportOrderProblem(id, req.user.id, reason.trim());

      if (!flagged) {
        return res.status(400).json({
          success: false,
          message: "This order can no longer be reported (it may already be paid out, or wasn't found).",
        });
      }

      const order = await OrderModel.getOrderForViewer(id, req.user.id, req.user.role);
      if (order) {
        const NotificationModel = require("../model/notificationModel");
        await NotificationModel.createOwnerNotification(
          order.owner_id,
          order.restaurant_id,
          `A customer reported a problem with order #${id}. Payout is on hold until this is resolved.`,
          "dispute"
        );
      }

      return res.status(200).json({
        success: true,
        message: "Thanks - we've flagged this order and paused any payout until it's resolved.",
      });
    } catch (error) {
      if (error.code === "MIGRATION_NOT_RUN") {
        return res.status(503).json({
          success: false,
          message: "Reporting a problem isn't available yet - please contact support directly for now.",
        });
      }
      console.error("Report order problem error:", error);
      return res.status(500).json({ success: false, message: "Failed to report the problem" });
    }
  },
};

module.exports = orderController;
