-- Adds the automatic-payout / dispute-report columns that
-- server/model/orderModel.js, server/controller/orderController.js and
-- server/config/payoutCron.js already rely on.
--
-- THIS IS THE MISSING PIECE that made "Report a problem" (and the whole
-- automatic payout / dispute flow behind it) silently fail: the code was
-- shipped, but this migration was never delivered, so the `orders` table
-- never got the columns it writes to. Every report attempt was hitting a
-- MySQL "Unknown column 'payout_status' in 'field list'" (ER_BAD_FIELD_ERROR),
-- which the controller catches and turns into:
--   "Reporting a problem isn't available yet - please contact support
--    directly for now."
-- i.e. the report always failed with that message, no matter what the
-- customer typed.
--
-- Run this once against your database:

ALTER TABLE orders
  ADD COLUMN completed_at DATETIME DEFAULT NULL,
  ADD COLUMN estimated_delivery_minutes INT DEFAULT NULL,
  ADD COLUMN payout_status ENUM('none', 'processing', 'paid_out', 'failed', 'disputed') NOT NULL DEFAULT 'none',
  ADD COLUMN payout_reference VARCHAR(64) DEFAULT NULL,
  ADD COLUMN payout_failure_reason VARCHAR(255) DEFAULT NULL,
  ADD COLUMN disputed_at DATETIME DEFAULT NULL,
  ADD COLUMN dispute_reason TEXT DEFAULT NULL;
