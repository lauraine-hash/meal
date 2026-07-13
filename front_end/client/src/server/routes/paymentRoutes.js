const express = require("express");
const router = express.Router();
const paymentController = require("../controller/paymentController");
const { verifyToken, requireRole } = require("../middleware/auth");

// Note: POST /api/payments/webhook is mounted directly in server.js
// (before this router), since CamPay calls it unauthenticated.

router.post("/order/checkout", verifyToken, paymentController.createOrderCheckout);

router.post("/ai-subscription/checkout", verifyToken, paymentController.createAiSubscriptionCheckout);
router.get("/ai-subscription/status", verifyToken, paymentController.getAiSubscriptionStatus);

router.post(
  "/owner-subscription/checkout",
  verifyToken,
  requireRole(["owner", "admin"]),
  paymentController.createOwnerSubscriptionCheckout
);
router.get("/owner-subscription/status", verifyToken, paymentController.getOwnerSubscriptionStatus);

router.get("/status/:reference", verifyToken, paymentController.getTransactionStatus);

module.exports = router;
