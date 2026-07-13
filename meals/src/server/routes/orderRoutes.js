const express = require("express");
const router = express.Router();
const orderController = require("../controller/orderController");
const { verifyToken, requireRole } = require("../middleware/auth");

router.use(verifyToken);

// Specific/static paths first so they aren't swallowed by "/:id/..."
router.get("/me", orderController.getMyOrders);
router.get("/owner", requireRole(["owner", "admin"]), orderController.getOwnerOrders);
router.get("/owner/balance", requireRole(["owner", "admin"]), orderController.getOwnerBalance);

router.get("/admin", requireRole("admin"), orderController.getAllOrdersAdmin);
router.get("/admin/settlement", requireRole("admin"), orderController.getSettlementSummary);
router.get("/admin/settlement/:restaurantId", requireRole("admin"), orderController.getUnsettledOrdersForRestaurant);
router.post("/admin/settlement/:restaurantId/settle", requireRole("admin"), orderController.settleRestaurantOrders);

router.get("/:id/items", orderController.getOrderItems);
router.get("/:id/receipt", orderController.getOrderReceipt);
router.put("/:id/status", requireRole(["owner", "admin"]), orderController.updateOrderStatus);
router.post("/:id/confirm-delivery", orderController.confirmDelivery);
router.post("/:id/report-problem", orderController.reportOrderProblem);

module.exports = router;
