-- Adds password-reset support: a short-lived, hashed verification code
-- emailed to the user, plus its expiry. The code is stored bcrypt-hashed
-- (like the password itself) rather than in plaintext, and is single-use -
-- resetPassword() clears both columns as soon as it's successfully used.
--
-- Run this once against your database:

ALTER TABLE users
  ADD COLUMN reset_code_hash VARCHAR(255) DEFAULT NULL,
  ADD COLUMN reset_code_expires DATETIME DEFAULT NULL;
