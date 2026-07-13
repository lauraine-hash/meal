-- Migration: automatic owner payouts via CamPay disbursement
-- Run this against your existing meal_pref database (e.g. via phpMyAdmin's
-- SQL tab, or `mysql -u root meal_pref < this_file.sql`).

-- 1. Orders currently uses MyISAM, which does NOT support transactions.
--    orderModel.js already uses connection.beginTransaction()/rollback()
--    (for checkout) and this migration adds payout logic that also needs
--    real transaction safety (so a crash mid-payout can't double-pay or
--    leave things in a half-updated state). Converting to InnoDB is required,
--    not optional, before automatic payouts go live.
ALTER TABLE `orders` ENGINE=InnoDB;
ALTER TABLE `order_items` ENGINE=InnoDB;

-- 2. New columns for the completed -> dispute-window -> payout flow.
ALTER TABLE `orders`
  ADD COLUMN `completed_at` TIMESTAMP NULL DEFAULT NULL AFTER `status`,
  ADD COLUMN `payout_status` ENUM('none', 'processing', 'paid_out', 'failed', 'disputed')
      NOT NULL DEFAULT 'none' AFTER `settled_at`,
  ADD COLUMN `payout_reference` VARCHAR(64) DEFAULT NULL AFTER `payout_status`,
  ADD COLUMN `payout_failure_reason` VARCHAR(255) DEFAULT NULL AFTER `payout_reference`,
  ADD COLUMN `disputed_at` TIMESTAMP NULL DEFAULT NULL AFTER `payout_failure_reason`,
  ADD COLUMN `dispute_reason` VARCHAR(500) DEFAULT NULL AFTER `disputed_at`;

-- 3. Backfill: any order that's already "completed" from before this
--    migration existed should NOT be auto-paid retroactively - leave it
--    for manual settlement via the existing Settlements tab instead.
--    (payout_status defaults to 'none', which the cron job would pick up,
--    so we explicitly mark pre-existing completed orders as 'paid_out'
--    if they were already settled, or leave 'none' only for genuinely new ones.)
UPDATE `orders` SET `payout_status` = 'paid_out' WHERE `status` = 'completed' AND `settled_at` IS NOT NULL;

-- Index to make the cron job's lookup fast as order volume grows.
CREATE INDEX `idx_orders_payout_lookup` ON `orders` (`payout_status`, `completed_at`);
