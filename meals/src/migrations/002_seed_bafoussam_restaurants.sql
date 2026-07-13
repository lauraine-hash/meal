-- Seed data: 8 real restaurants in Bafoussam, Cameroon, with real
-- coordinates (from Google Places) for map/geolocation testing.
--
-- Run this in phpMyAdmin's SQL tab against your `meal_pref` database.
-- This ONLY inserts data (no ALTER TABLE, no schema changes) - safe to
-- run regardless of whether you've run any other migration.
--
-- Each restaurant needs a real owner_id (users.id is NOT NULL, no
-- default), so this creates one placeholder "owner" user per restaurant
-- first.
--
-- IMPORTANT - before running this file:
-- Replace REPLACE_WITH_BCRYPT_HASH below with a REAL bcrypt hash. Run
-- this on your own machine (uses the bcryptjs you already have installed):
--
--   node -e "console.log(require('bcryptjs').hashSync('Bafoussam2026!', 10))"
--
-- Copy the output and paste it in place of every REPLACE_WITH_BCRYPT_HASH
-- below (they're all the same password, so it's the same hash each time -
-- just find-and-replace). Do NOT use a hash you haven't generated
-- yourself - a wrong/fake hash means these accounts can never log in.

INSERT INTO `users` (`username`, `email`, `password`, `phone`, `role`, `status`) VALUES
('La Terrasse Owner',        'owner.laterrasse@tast.demo',   'REPLACE_WITH_BCRYPT_HASH', '237659930961', 'owner', 'active'),
('Friends Chickens Owner',   'owner.friendschickens@tast.demo','REPLACE_WITH_BCRYPT_HASH', '237693753936', 'owner', 'active'),
('Omulema Owner',            'owner.omulema@tast.demo',       'REPLACE_WITH_BCRYPT_HASH', '237655270981', 'owner', 'active'),
('ASAT Restaurant Owner',    'owner.asat@tast.demo',          'REPLACE_WITH_BCRYPT_HASH', '237671258176', 'owner', 'active'),
('Restaurant SIM Owner',     'owner.sim@tast.demo',           'REPLACE_WITH_BCRYPT_HASH', '237672384625', 'owner', 'active'),
('Happy Land Owner',         'owner.happyland@tast.demo',     'REPLACE_WITH_BCRYPT_HASH', '237694827326', 'owner', 'active'),
('Ets Delice Owner',         'owner.etsdelice@tast.demo',     'REPLACE_WITH_BCRYPT_HASH', '237687283571', 'owner', 'active'),
('Chez Kings Owner',         'owner.chezkings@tast.demo',     'REPLACE_WITH_BCRYPT_HASH', '237696951823', 'owner', 'active');

-- Grab the IDs we just inserted (works because AUTO_INCREMENT IDs are
-- sequential within this single script run - safe here, not a general
-- pattern for concurrent inserts).
SET @terrasse_owner   = (SELECT id FROM users WHERE email = 'owner.laterrasse@tast.demo');
SET @friends_owner    = (SELECT id FROM users WHERE email = 'owner.friendschickens@tast.demo');
SET @omulema_owner    = (SELECT id FROM users WHERE email = 'owner.omulema@tast.demo');
SET @asat_owner       = (SELECT id FROM users WHERE email = 'owner.asat@tast.demo');
SET @sim_owner        = (SELECT id FROM users WHERE email = 'owner.sim@tast.demo');
SET @happyland_owner  = (SELECT id FROM users WHERE email = 'owner.happyland@tast.demo');
SET @etsdelice_owner  = (SELECT id FROM users WHERE email = 'owner.etsdelice@tast.demo');
SET @chezkings_owner  = (SELECT id FROM users WHERE email = 'owner.chezkings@tast.demo');

INSERT INTO `restaurants`
  (`owner_id`, `name`, `description`, `address`, `phone`, `image`, `average_rating`, `status`, `latitude`, `longitude`) VALUES
(@terrasse_owner,  'La Terrasse',
  'Classy restaurant with a diverse menu in an artistic setting, in the heart of Bafoussam.',
  'Ancien marche de fruits, face Belgocam, Bafoussam', '237659930961', '/restaurant/bafoussam-la-terrasse.jpg',
  4.1, 'active', 5.4887618, 10.4053040),

(@friends_owner, 'Friends Chickens',
  'The best place in Bafoussam for breaded/fried chicken, with a diverse menu.',
  'Carrefour Touristique, Bafoussam', '237693753936', '/restaurant/bafoussam-friends-chickens.jpg',
  3.7, 'active', 5.4776470, 10.4086570),

(@omulema_owner, 'Restaurant Lounge Omulema',
  'Fresh, tasty food with good ambiance and music - a Bafoussam favorite.',
  'Bafoussam', '237655270981', '/restaurant/bafoussam-omulema.jpg',
  4.3, 'active', 5.4779015, 10.4198388),

(@asat_owner, 'ASAT Restaurant',
  'Quality Cameroonian delicacies at affordable prices, behind BICEC Bank.',
  'Behind BICEC Bank, Bafoussam', '237671258176', '/restaurant/bafoussam-asat.jpg',
  4.1, 'active', 5.4751383, 10.4197882),

(@sim_owner, 'Restaurant SIM',
  'Welcoming snack-bar and restaurant with clean, affordable service.',
  'Bafoussam', '237672384625', '/restaurant/bafoussam-sim.jpg',
  3.8, 'active', 5.4671693, 10.4175074),

(@happyland_owner, 'Happy Land',
  'Family-friendly spot known for pizza and shawarma, open 24 hours.',
  'Boulevard Eveche, Bafoussam', '237694827326', '/restaurant/bafoussam-happyland.jpg',
  4.7, 'active', 5.4742602, 10.4367450),

(@etsdelice_owner, 'Ets Delice Cuisine Restaurant',
  'Traditional Cameroonian dishes in a cosy, secure environment - delivery available.',
  '2eme Carrefour Eveche, Bafoussam', '237687283571', '/restaurant/bafoussam-etsdelice.jpg',
  4.7, 'active', 5.4718171, 10.4339262),

(@chezkings_owner, 'Cafe Restaurant Chez King''s',
  'Recently renovated cafe-restaurant known for great food and service.',
  'Djeumoun, Bafoussam', '237696951823', '/restaurant/bafoussam-chezkings.jpg',
  4.5, 'active', 5.4812908, 10.4269579);
