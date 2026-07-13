-- Migration: estimated delivery time, set by the owner when accepting an order.
--
-- Run this in phpMyAdmin's SQL tab against your `meal_pref` database.
-- This ONLY adds a column - safe to run regardless of whether you've
-- run 001/002/003.

ALTER TABLE `orders`
  ADD COLUMN `estimated_delivery_minutes` INT DEFAULT NULL AFTER `status`;

-- NULL means "no estimate given yet" (order still pending, or owner
-- hasn't set one). Once the owner accepts the order and provides an
-- estimate, this holds a plain number of minutes (e.g. 35) - kept
-- simple on purpose rather than a timestamp, since "35 minutes from
-- whenever they accepted" is what a customer actually wants to see,
-- not a raw datetime.
