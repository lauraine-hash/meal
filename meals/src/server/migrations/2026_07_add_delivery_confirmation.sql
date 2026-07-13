-- Adds real order-tracking / delivery-confirmation support.
--
-- Today an owner can mark an order "completed" from their dashboard, but
-- there is no record of whether the *customer* ever actually confirmed
-- they received it - "completed" just means "the owner says so". This
-- adds a lightweight audit trail so the system (and the admin, if a
-- dispute comes up) can tell the difference between "owner marked it
-- done" and "the customer tapped 'I received my order'".
--
-- delivery_confirmed_by is nullable and only gets set the moment an
-- order actually transitions to 'completed' via a confirmation action -
-- old/existing completed orders are simply left NULL ("unknown/legacy").
--
-- Run this once against your database:

ALTER TABLE orders
  ADD COLUMN delivery_confirmed_at DATETIME DEFAULT NULL,
  ADD COLUMN delivery_confirmed_by ENUM('customer', 'owner', 'admin') DEFAULT NULL;
