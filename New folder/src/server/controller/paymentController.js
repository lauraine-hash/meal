const campay = require("../config/campay");
const AuthModel = require("../model/authModel");
const OrderModel = require("../model/orderModel");
const RestaurantModel = require("../model/restaurantmodel");
const CampayTransactionModel = require("../model/campayTransactionModel");
const NotificationModel = require("../model/notificationModel");
const { sendMail } = require("../config/mailer");

const AI_PRICE_FCFA = 5000;
const OWNER_PRICE_FCFA = 10000;

// Subscriptions (AI Assistant, Restaurant Owner) are paid TO THE
// PLATFORM, not to any restaurant - these still use one set of
// credentials from .env, same as before. Only restaurant ORDER checkout
// is per-restaurant now (see createOrderCheckout below), since that
// money needs to land directly with whichever restaurant the order is for.
const PLATFORM_CREDENTIALS = {
  username: process.env.CAMPAY_APP_USERNAME,
  password: process.env.CAMPAY_APP_PASSWORD,
};

// CamPay requires the country code with no leading +, e.g. "237670000000".
// Accepts "670000000", "+237670000000", "237670000000" and normalizes them.
function normalizePhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.startsWith("237")) return digits;
  if (digits.length === 9) return `237${digits}`;
  return digits;
}

const paymentController = {
  // POST /api/payments/order/checkout
  //   { restaurantId, items: [{ menuId, quantity }], delivery: { lat, lng, address }, phone }
  // Creates an UNPAID order (server-validated prices), then pushes a
  // Mobile Money collection prompt to the customer's phone - AUTHENTICATED
  // AS THE RESTAURANT'S OWN CAMPAY ACCOUNT, so the money lands directly
  // with them, never the platform. The order only becomes real (visible
  // to customer/owner/admin) once the webhook - or the status-poll
  // fallback - confirms payment.
  //
  // A cart with items from several restaurants means the frontend calls
  // this endpoint once PER restaurant (see pages/Cart.jsx) - this
  // endpoint itself only ever handles a single restaurant's order.
  async createOrderCheckout(req, res) {
    try {
      const userId = req.user.id;
      const { restaurantId, items, delivery, phone } = req.body;

      if (!restaurantId || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
          success: false,
          message: "restaurantId and a non-empty items array are required",
        });
      }

      if (!delivery || delivery.lat == null || delivery.lng == null) {
        return res.status(400).json({
          success: false,
          message: "A delivery location (map pin) is required before checkout.",
        });
      }

      const normalizedPhone = normalizePhone(phone);
      if (!normalizedPhone || normalizedPhone.length < 12) {
        return res.status(400).json({
          success: false,
          message: "A valid MTN or Orange Mobile Money phone number is required.",
        });
      }

      // Check THIS restaurant's own CamPay setup before creating an
      // order for them - each restaurant is independently gated, so one
      // unconfigured restaurant never blocks orders to others.
      const credentials = await RestaurantModel.getCampayCredentials(restaurantId);
      if (!campay.isSimulated && !credentials) {
        return res.status(400).json({
          success: false,
          message: "This restaurant hasn't set up its payment account yet, so it can't accept orders.",
        });
      }

      const { orderId, total } = await OrderModel.createPendingOrder(
        userId,
        restaurantId,
        items,
        {
          lat: delivery.lat,
          lng: delivery.lng,
          address: delivery.address || null,
        }
      );

      const collect = await campay.initiateCollect({
        credentials, // null in simulation mode - the simulator ignores it entirely
        amount: total,
        phone: normalizedPhone,
        description: `Order #${orderId}`,
        externalReference: `order-${orderId}`,
      });

      await OrderModel.attachCampayReference(orderId, collect.reference);
      await CampayTransactionModel.create({
        reference: collect.reference,
        purpose: "restaurant_order",
        userId,
        orderId,
        phone: normalizedPhone,
        amount: total,
      });

      return res.status(200).json({
        success: true,
        reference: collect.reference,
        orderId,
        total,
        message: "Check your phone and enter your Mobile Money PIN to confirm payment.",
      });
    } catch (error) {
      console.error("Create order checkout error:", error?.response?.data || error);
      return res.status(400).json({
        success: false,
        message: error?.response?.data?.message || error.message || "Failed to start checkout",
      });
    }
  },

  // POST /api/payments/ai-subscription/checkout   { phone }
  // Platform-level charge (not restaurant-specific) - uses PLATFORM_CREDENTIALS.
  async createAiSubscriptionCheckout(req, res) {
    if (!campay.isSimulated && !(PLATFORM_CREDENTIALS.username && PLATFORM_CREDENTIALS.password)) {
      return res.status(500).json({
        success: false,
        message: "Payments are not configured yet. Set CAMPAY_APP_USERNAME/CAMPAY_APP_PASSWORD in .env.",
      });
    }

    try {
      const userId = req.user.id;
      const normalizedPhone = normalizePhone(req.body.phone);

      if (!normalizedPhone || normalizedPhone.length < 12) {
        return res.status(400).json({
          success: false,
          message: "A valid MTN or Orange Mobile Money phone number is required.",
        });
      }

      const collect = await campay.initiateCollect({
        credentials: PLATFORM_CREDENTIALS,
        amount: AI_PRICE_FCFA,
        phone: normalizedPhone,
        description: "AI Assistant - Monthly subscription",
        externalReference: `ai-sub-${userId}-${Date.now()}`,
      });

      await CampayTransactionModel.create({
        reference: collect.reference,
        purpose: "ai_subscription",
        userId,
        phone: normalizedPhone,
        amount: AI_PRICE_FCFA,
      });

      return res.status(200).json({
        success: true,
        reference: collect.reference,
        message: "Check your phone and enter your Mobile Money PIN to confirm payment.",
      });
    } catch (error) {
      console.error("Create AI checkout error:", error?.response?.data || error);
      return res.status(500).json({ success: false, message: "Failed to start checkout" });
    }
  },

  // GET /api/payments/ai-subscription/status
  async getAiSubscriptionStatus(req, res) {
    try {
      const info = await AuthModel.getAiSubscriptionInfo(req.user.id);
      const isSubscribed = await AuthModel.isAiSubscribed(req.user.id);

      return res.status(200).json({
        success: true,
        data: {
          isSubscribed,
          expiresAt: info?.ai_subscription_expires_at || null,
          price: AI_PRICE_FCFA,
        },
      });
    } catch (error) {
      console.error("Get AI subscription status error:", error);
      return res.status(500).json({ success: false, message: "Failed to fetch subscription status" });
    }
  },

  // POST /api/payments/owner-subscription/checkout   { phone }
  // Only meaningful once the user's owner request has been approved
  // (role === "owner") - this is the 10,000 FCFA/month required to use
  // owner features. Platform-level charge - uses PLATFORM_CREDENTIALS.
  async createOwnerSubscriptionCheckout(req, res) {
    if (!campay.isSimulated && !(PLATFORM_CREDENTIALS.username && PLATFORM_CREDENTIALS.password)) {
      return res.status(500).json({
        success: false,
        message: "Payments are not configured yet. Set CAMPAY_APP_USERNAME/CAMPAY_APP_PASSWORD in .env.",
      });
    }

    if (req.user.role !== "owner" && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only approved restaurant owners can subscribe to this plan.",
      });
    }

    try {
      const userId = req.user.id;
      const normalizedPhone = normalizePhone(req.body.phone);

      if (!normalizedPhone || normalizedPhone.length < 12) {
        return res.status(400).json({
          success: false,
          message: "A valid MTN or Orange Mobile Money phone number is required.",
        });
      }

      const collect = await campay.initiateCollect({
        credentials: PLATFORM_CREDENTIALS,
        amount: OWNER_PRICE_FCFA,
        phone: normalizedPhone,
        description: "Restaurant Owner - Monthly subscription",
        externalReference: `owner-sub-${userId}-${Date.now()}`,
      });

      await CampayTransactionModel.create({
        reference: collect.reference,
        purpose: "owner_subscription",
        userId,
        phone: normalizedPhone,
        amount: OWNER_PRICE_FCFA,
      });

      return res.status(200).json({
        success: true,
        reference: collect.reference,
        message: "Check your phone and enter your Mobile Money PIN to confirm payment.",
      });
    } catch (error) {
      console.error("Create owner checkout error:", error?.response?.data || error);
      return res.status(500).json({ success: false, message: "Failed to start checkout" });
    }
  },

  // GET /api/payments/owner-subscription/status
  async getOwnerSubscriptionStatus(req, res) {
    try {
      const info = await AuthModel.getOwnerSubscriptionInfo(req.user.id);
      const isSubscribed = await AuthModel.isOwnerSubscribed(req.user.id);
      const inGracePeriod = await AuthModel.isOwnerInGracePeriod(req.user.id);

      return res.status(200).json({
        success: true,
        data: {
          isSubscribed,
          inGracePeriod,
          expiresAt: info?.owner_subscription_expires_at || null,
          price: OWNER_PRICE_FCFA,
        },
      });
    } catch (error) {
      console.error("Get owner subscription status error:", error);
      return res.status(500).json({ success: false, message: "Failed to fetch subscription status" });
    }
  },

  // GET /api/payments/status/:reference
  // Polling fallback for when the customer's app is open and waiting -
  // CamPay webhooks can be delayed, so the frontend polls this every
  // few seconds after initiating a collect, in addition to the webhook
  // below eventually firing (whichever arrives first wins, both paths
  // are idempotent via CampayTransactionModel.markStatus).
  async getTransactionStatus(req, res) {
    try {
      const { reference } = req.params;

      const txn = await CampayTransactionModel.getByReference(reference);
      if (!txn || txn.user_id !== req.user.id) {
        return res.status(404).json({ success: false, message: "Transaction not found" });
      }

      if (txn.status !== "pending") {
        return res.status(200).json({ success: true, data: { status: txn.status } });
      }

      // Restaurant orders check status using THAT restaurant's own
      // credentials; subscriptions use the platform's - matches whichever
      // credentials the collection was originally created with.
      let credentials = PLATFORM_CREDENTIALS;
      if (txn.purpose === "restaurant_order" && txn.order_id) {
        const order = await OrderModel.getOrderForViewer(txn.order_id, req.user.id, req.user.role);
        if (order) {
          credentials = await RestaurantModel.getCampayCredentials(order.restaurant_id);
        }
      }

      const remote = await campay.getTransactionStatus(reference, credentials);
      const remoteStatus = String(remote.status || "").toUpperCase();

      if (remoteStatus === "SUCCESSFUL") {
        await resolveSuccessfulTransaction(txn);
        return res.status(200).json({ success: true, data: { status: "successful" } });
      }

      if (remoteStatus === "FAILED") {
        await CampayTransactionModel.markStatus(reference, "failed");
        return res.status(200).json({ success: true, data: { status: "failed" } });
      }

      return res.status(200).json({ success: true, data: { status: "pending" } });
    } catch (error) {
      console.error("Get transaction status error:", error?.response?.data || error);
      return res.status(500).json({ success: false, message: "Failed to check payment status" });
    }
  },

  // POST /api/payments/webhook  (CamPay callback - no signature scheme
  // like Stripe's; CamPay posts the final transaction status once the
  // customer confirms or declines on their phone)
  async handleWebhook(req, res) {
    try {
      const { reference, status } = req.body;

      if (!reference) {
        return res.status(400).json({ success: false, message: "Missing reference" });
      }

      const txn = await CampayTransactionModel.getByReference(reference);
      if (!txn) {
        // Unknown reference - acknowledge anyway so CamPay doesn't retry forever
        return res.status(200).json({ received: true });
      }

      const normalizedStatus = String(status || "").toUpperCase();

      if (normalizedStatus === "SUCCESSFUL") {
        await resolveSuccessfulTransaction(txn);
      } else if (normalizedStatus === "FAILED") {
        await CampayTransactionModel.markStatus(reference, "failed");
        if (txn.purpose === "restaurant_order" && txn.order_id) {
          await OrderModel.markOrderFailed(txn.order_id);
        }
      }

      return res.status(200).json({ received: true });
    } catch (error) {
      console.error("Webhook processing error:", error);
      // Still acknowledge receipt so CamPay doesn't keep retrying forever
      // on a transient DB error - check logs instead.
      return res.status(200).json({ received: true });
    }
  },
};

// Shared by both the webhook and the status-poll fallback - whichever
// notices the SUCCESSFUL status first runs this; markStatus's "only if
// still pending" guard makes it safe to call from both paths.
async function resolveSuccessfulTransaction(txn) {
  const updated = await CampayTransactionModel.markStatus(txn.reference, "successful");
  if (!updated) return; // already resolved by the other path

  if (txn.purpose === "restaurant_order") {
    await handlePaidOrder(txn);
  } else if (txn.purpose === "ai_subscription") {
    await activateAiSubscription(txn);
  } else if (txn.purpose === "owner_subscription") {
    await activateOwnerSubscription(txn);
  }
}

async function handlePaidOrder(txn) {
  const orderUpdated = await OrderModel.markOrderPaid(txn.order_id);
  if (!orderUpdated) return; // already marked paid

  const order = await OrderModel.getOrderByCampayReference(txn.reference);
  if (!order) return;

  const deliveryLine = order.delivery_address ? ` Deliver to: ${order.delivery_address}.` : "";
  const customerName = order.username || "A customer";

  await NotificationModel.createOwnerNotification(
    order.owner_id,
    order.restaurant_id,
    `Order made by ${customerName} - payment of ${order.total_amount} FCFA received directly to your CamPay account.${deliveryLine}`,
    "order"
  );

  const ownerProfile = await AuthModel.getProfile(order.owner_id);
  if (ownerProfile?.email) {
    const mapLink = order.delivery_lat && order.delivery_lng
      ? `https://www.openstreetmap.org/?mlat=${order.delivery_lat}&mlon=${order.delivery_lng}#map=17/${order.delivery_lat}/${order.delivery_lng}`
      : null;

    await sendMail({
      to: ownerProfile.email,
      subject: `Payment received - ${order.total_amount} FCFA from ${customerName}`,
      html: `
        <p>Hi ${ownerProfile.username || "there"},</p>
        <p><strong>${customerName}</strong> just placed an order on <strong>${order.restaurant_name}</strong>, and the payment has been sent directly to your CamPay account.</p>
        <p><strong>Order #${order.id}</strong> — Amount received: <strong>${order.total_amount} FCFA</strong></p>
        ${order.delivery_address ? `<p><strong>Delivery address:</strong> ${order.delivery_address}</p>` : ""}
        ${mapLink ? `<p><strong>Delivery location:</strong> <a href="${mapLink}">View on map</a></p>` : ""}
        <p>Log in to your owner dashboard to accept the order and set an estimated delivery time.</p>
      `,
    });
  }

  const allUsers = await AuthModel.getAllUsers();
  const admins = allUsers.filter((u) => u.role === "admin");
  for (const admin of admins) {
    await NotificationModel.createNotification(
      admin.id,
      `New paid order #${order.id} (${order.total_amount} FCFA) at ${order.restaurant_name}.`,
      "order"
    );
  }

  if (order.email) {
    await sendMail({
      to: order.email,
      subject: "Your order is confirmed!",
      html: `
        <p>Hi ${order.username || "there"},</p>
        <p>Your Mobile Money payment for order <strong>#${order.id}</strong> at <strong>${order.restaurant_name}</strong> was successful.</p>
        <p><strong>Total paid:</strong> ${order.total_amount} FCFA</p>
        <p>The restaurant has been notified and will start preparing your order shortly.</p>
        <p>You can download your PDF receipt anytime from <strong>My Orders</strong> in your dashboard.</p>
      `,
    });
  }

  console.log(`[campay] Order #${order.id} marked paid, owner + admin notified.`);
}

async function activateAiSubscription(txn) {
  const expiresAt = new Date();
  expiresAt.setMonth(expiresAt.getMonth() + 1);

  await AuthModel.setAiSubscription(txn.user_id, { phone: txn.phone, expiresAt });
  console.log(`[campay] AI subscription activated for user ${txn.user_id}, renews ${expiresAt}`);
}

async function activateOwnerSubscription(txn) {
  const expiresAt = new Date();
  expiresAt.setMonth(expiresAt.getMonth() + 1);

  await AuthModel.setOwnerSubscription(txn.user_id, { phone: txn.phone, expiresAt });
  console.log(`[campay] Owner subscription activated for user ${txn.user_id}, renews ${expiresAt}`);
}

module.exports = paymentController;
