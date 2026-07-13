-- Migration: per-restaurant CamPay credentials (direct-to-restaurant payments)
--
-- Run this in phpMyAdmin's SQL tab against your `meal_pref` database.
-- This ONLY adds columns (no engine change, no data rewrite) - safe to
-- run regardless of whether you've run 001 or 002.

ALTER TABLE `restaurants`
  ADD COLUMN `campay_username` VARCHAR(255) DEFAULT NULL AFTER `longitude`,
  ADD COLUMN `campay_password_encrypted` TEXT DEFAULT NULL AFTER `campay_username`,
  ADD COLUMN `campay_configured` TINYINT(1) NOT NULL DEFAULT 0 AFTER `campay_password_encrypted`;

-- campay_password_encrypted is encrypted at rest (see server/config/crypto.js)
-- using CREDENTIAL_ENCRYPTION_KEY from .env - never stored or displayed
-- in plain text once saved. campay_configured is a simple boolean flag
-- so checkout can quickly check "can this restaurant accept payment?"
-- without decrypting anything.
