-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3306
-- Generation Time: Jul 13, 2026 at 04:53 PM
-- Server version: 8.2.0
-- PHP Version: 8.2.13

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `meal_pref`
--

-- --------------------------------------------------------

--
-- Table structure for table `ai_chats`
--

DROP TABLE IF EXISTS `ai_chats`;
CREATE TABLE IF NOT EXISTS `ai_chats` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `message` longtext,
  `sender` varchar(20) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `ai_chats`
--

INSERT INTO `ai_chats` (`id`, `user_id`, `message`, `sender`, `created_at`) VALUES
(15, 11, 'i want to loose weight', 'user', '2026-07-12 08:05:57'),
(16, 11, 'Sorry, I\'m having trouble answering right now - please try again in a moment.', 'ai', '2026-07-12 08:06:20'),
(31, 11, 'i want to loose weight?', 'user', '2026-07-12 12:39:25'),
(32, 11, 'Sorry, I\'m having trouble answering right now - please try again in a moment.', 'ai', '2026-07-12 12:39:26'),
(30, 11, 'Sorry, I\'m having trouble answering right now - please try again in a moment.', 'ai', '2026-07-12 10:50:58'),
(19, 11, 'i want to loose weight', 'user', '2026-07-12 08:56:14'),
(20, 11, 'Sorry, I\'m having trouble answering right now - please try again in a moment.', 'ai', '2026-07-12 08:56:15'),
(28, 10, 'Sorry, I\'m having trouble answering right now - please try again in a moment.', 'ai', '2026-07-12 09:31:35'),
(29, 11, 'i want to loose weight', 'user', '2026-07-12 10:50:55'),
(27, 10, 'I want to lose weight on a tight budget', 'user', '2026-07-12 09:31:01'),
(25, 11, 'i want to loose weight', 'user', '2026-07-12 09:23:49'),
(26, 11, 'Sorry, I\'m having trouble answering right now - please try again in a moment.', 'ai', '2026-07-12 09:24:42');

-- --------------------------------------------------------

--
-- Table structure for table `campay_transactions`
--

DROP TABLE IF EXISTS `campay_transactions`;
CREATE TABLE IF NOT EXISTS `campay_transactions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `reference` varchar(64) NOT NULL,
  `purpose` enum('restaurant_order','ai_subscription','owner_subscription') NOT NULL,
  `user_id` int NOT NULL,
  `order_id` int DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `amount` decimal(10,2) NOT NULL,
  `status` enum('pending','successful','failed') NOT NULL DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `resolved_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `reference` (`reference`),
  KEY `user_id` (`user_id`),
  KEY `order_id` (`order_id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `campay_transactions`
--

INSERT INTO `campay_transactions` (`id`, `reference`, `purpose`, `user_id`, `order_id`, `phone`, `amount`, `status`, `created_at`, `resolved_at`) VALUES
(1, '8271ca77-5fe9-4a00-9757-5eb738800308', 'restaurant_order', 11, 7, '237698081022', 8000.00, 'successful', '2026-07-05 21:04:45', '2026-07-05 21:04:52'),
(2, '25477d1b-b1f8-453c-b960-3cfdbf6b9233', 'owner_subscription', 10, NULL, '237698081022', 10000.00, 'successful', '2026-07-05 21:07:31', '2026-07-05 21:07:38'),
(3, '7da2ef0e-541a-41d9-b5ac-62efb31cdcf8', 'restaurant_order', 10, 9, '237698081022', 8000.00, 'successful', '2026-07-05 22:03:01', '2026-07-05 22:03:07'),
(4, '8bda3120-6362-427a-9c28-aa88b7d914ce', 'restaurant_order', 10, 10, '237698081022', 8000.00, 'successful', '2026-07-05 22:43:53', '2026-07-05 22:43:59'),
(5, '706fc38c-d80e-471e-a8b1-c17d3389bb90', 'restaurant_order', 10, 11, '237698081022', 7000.00, 'successful', '2026-07-05 22:53:28', '2026-07-05 22:53:34'),
(6, '7bef0479-54d8-402f-b066-ba0aa5c03e40', 'restaurant_order', 20, 12, '237698081022', 7000.00, 'successful', '2026-07-09 09:45:34', '2026-07-09 09:45:40'),
(7, 'eb1cc849-0354-42b4-9bb8-39e49b506b2b', 'ai_subscription', 11, NULL, '237698081022', 5000.00, 'successful', '2026-07-12 07:59:40', '2026-07-12 07:59:46'),
(8, '0bcdfa96-6823-43ed-bf55-521774a8bbc9', 'ai_subscription', 10, NULL, '237698081022', 5000.00, 'pending', '2026-07-12 09:27:03', NULL),
(9, 'f7f74f4f-b97f-4566-a9fb-0e5674126455', 'ai_subscription', 10, NULL, '237698081022', 5000.00, 'pending', '2026-07-12 09:27:36', NULL),
(10, '82e03d87-e46d-437b-9e72-942034d4aa4e', 'ai_subscription', 10, NULL, '237698081022', 5000.00, 'successful', '2026-07-12 09:30:44', '2026-07-12 09:30:50'),
(11, 'c8587632-89f9-405e-8985-a0ae5def0ef1', 'restaurant_order', 11, 13, '237698081022', 7000.00, 'successful', '2026-07-12 15:43:54', '2026-07-12 15:44:00');

-- --------------------------------------------------------

--
-- Table structure for table `favorites`
--

DROP TABLE IF EXISTS `favorites`;
CREATE TABLE IF NOT EXISTS `favorites` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `restaurant_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `restaurant_id` (`restaurant_id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `ingredients`
--

DROP TABLE IF EXISTS `ingredients`;
CREATE TABLE IF NOT EXISTS `ingredients` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `benefits` text,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM AUTO_INCREMENT=49 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `ingredients`
--

INSERT INTO `ingredients` (`id`, `name`, `image`, `benefits`) VALUES
(1, 'Farine de blé', '/ingredient/farine.jpeg', 'Source d\'énergie, riche en glucides complexes'),
(2, 'Cacao en poudre', '/ingredient/coco_rape.jpeg', 'Riche en antioxydants, améliore l\'humeur'),
(3, 'Oeufs', '/ingredient/oeufs.jpeg', 'Excellente source de protéines et de vitamines B'),
(4, 'Lait entier', '/ingredient/lait.jpeg', 'Riche en calcium, vitamine D et protéines'),
(5, 'Beurre', '/ingredient/beurre.jpeg', 'Source de vitamines liposolubles A, D, E, K'),
(6, 'Sucre', '/ingredient/sucre.jpeg', 'Source rapide d\'énergie'),
(7, 'Ananas', '/ingredient/ananas.jpeg', 'Riche en bromélaïne, vitamine C, aide la digestion'),
(8, 'Gingembre frais', '/ingredient/gingembre.jpeg', 'Anti-inflammatoire, aide la digestion, antibactérien'),
(9, 'Attiéké (farine manioc fermentée)', '/ingredient/attieke.jpeg', 'Riche en glucides, faible en matières grasses'),
(10, 'Poisson (maquereau/tilapia)', '/ingredient/poisson.jpeg', 'Riche en oméga-3, protéines et vitamines B12'),
(11, 'Huile de palme rouge', '/ingredient/huile_palme.jpeg', 'Riche en vitamine A et antioxydants'),
(12, 'Tomate fraîche', '/ingredient/tomate.jpeg', 'Riche en lycopène, vitamine C et antioxydants'),
(13, 'Oignon', '/ingredient/oignon.jpeg', 'Antibactérien, riche en antioxydants, bon pour le coeur'),
(14, 'Piment africain', '/ingredient/piment.jpeg', 'Accélère le métabolisme, riche en vitamine C'),
(15, 'Noix de palme (graines de palme)', '/ingredient/noix_palme.jpeg', 'Riche en acides gras, vitamine E et antioxydants'),
(16, 'Viande de boeuf', '/ingredient/boeuf.jpeg', 'Riche en protéines, fer, zinc et vitamines B'),
(17, 'Poisson fumé', '/ingredient/poisson_fume.jpeg', 'Riche en protéines et oméga-3'),
(18, 'Crevettes/Écrevisses séchées', '/ingredient/crevettes.jpeg', 'Riche en protéines, calcium, iode et zinc'),
(19, 'Haricots à oeil noir (niébé)', '/ingredient/haricots.jpeg', 'Riche en protéines végétales, fibres et fer'),
(20, 'Poudre de baobab', '/ingredient/baobab.jpeg', 'Très riche en vitamine C (6x plus que l\'orange), calcium et antioxydants'),
(21, 'Graines d\'egusi (courge)', '/ingredient/egusi.jpeg', 'Riche en protéines, acides gras sains et vitamines'),
(22, 'Carottes', '/ingredient/carottes.jpeg', 'Très riche en bêta-carotène, vitamine A, bonne pour la vue'),
(23, 'Taro (macabo)', '/ingredient/taro.jpeg', 'Riche en fibres, potassium et vitamines B6'),
(24, 'Pépites de chocolat', '/ingredient/pepites_choco.jpeg', 'Riche en flavonoïdes et antioxydants'),
(25, 'Feuilles de ndolé', '/ingredient/ndole.jpeg', 'Riches en protéines végétales, fer et calcium - espèce de morinda'),
(26, 'Pâte d\'arachide', '/ingredient/arachide.jpeg', 'Riche en protéines, graisses saines, magnésium et vitamine E'),
(27, 'Feuilles d\'okok/Eru (Gnetum africanum)', '/ingredient/okok.jpeg', 'Riche en protéines, calcium, fer et antioxydants'),
(28, 'Escargots', '/ingredient/escargots.jpeg', 'Riche en protéines, fer, magnésium et faible en graisses'),
(29, 'Feuilles de folong (épinard sauvage)', '/ingredient/folong.jpeg', 'Riche en fer, vitamines A et C, aide la digestion'),
(30, 'Morue (poisson salé)', '/ingredient/morue.jpeg', 'Excellente source de protéines maigres et vitamine B12'),
(31, 'Banane plantain', '/ingredient/plantain.jpeg', 'Riche en potassium, vitamines A et C, énergie longue durée'),
(32, 'Manioc', '/ingredient/manioc.jpeg', 'Riche en glucides, source d\'énergie, sans gluten'),
(33, 'Garri (semoule manioc)', '/ingredient/garri.jpeg', 'Aliment de base, riche en glucides, sans gluten'),
(34, 'Banane mûre', '/ingredient/banane.jpeg', 'Riche en potassium, magnésium et vitamines B6'),
(35, 'Miel', '/ingredient/miel.jpeg', 'Antibactérien naturel, antioxydants, énergie rapide'),
(36, 'Fleurs d\'hibiscus (bissap)', '/ingredient/bissap.jpeg', 'Riche en antioxydants, abaisse la tension artérielle, vitamine C'),
(37, 'Citron', '/ingredient/citron.jpeg', 'Très riche en vitamine C, antibactérien, détoxifiant'),
(38, 'Haricots noirs/rouges', '/ingredient/haricots_rouges.jpeg', 'Riche en protéines végétales, fibres et fer'),
(39, 'Riz blanc', '/ingredient/riz.jpeg', 'Source d\'énergie, facile à digérer'),
(40, 'Poulet', '/ingredient/poulet.jpeg', 'Riche en protéines maigres, vitamines B et phosphore'),
(41, 'Porc', '/ingredient/porc.jpeg', 'Riche en protéines, vitamines B1 et zinc'),
(42, 'Noix de coco râpée', '/ingredient/coco_rapee.jpeg', 'Riche en fibres, fer et acides gras à chaîne moyenne'),
(43, 'Lait de coco', '/ingredient/lait_coco.jpeg', 'Riche en acides gras, potassium et magnésium'),
(44, 'Graines de pistache africaine (courge)', '/ingredient/pistache.jpeg', 'Riche en protéines, zinc, magnésium et acides gras sains'),
(45, 'Ail', '/ingredient/ail.jpeg', 'Antibactérien puissant, anti-inflammatoire, bon pour le coeur'),
(46, 'Rhum blanc', '/ingredient/rhum .jpeg', 'Alcool fermenté de canne à sucre'),
(47, 'Mayonnaise', '/ingredient/mayo.jpeg', 'Riche en graisses et vitamine E'),
(48, 'Menthe fraîche', '/ingredient/menthe.jpeg', 'Digestif, rafraîchissant, riche en antioxydants');

-- --------------------------------------------------------

--
-- Table structure for table `menus`
--

DROP TABLE IF EXISTS `menus`;
CREATE TABLE IF NOT EXISTS `menus` (
  `id` int NOT NULL AUTO_INCREMENT,
  `restaurant_id` int NOT NULL,
  `name` varchar(150) NOT NULL,
  `description` text,
  `price` decimal(10,2) DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `available` tinyint(1) DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `restaurant_id` (`restaurant_id`)
) ENGINE=MyISAM AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `menus`
--

INSERT INTO `menus` (`id`, `restaurant_id`, `name`, `description`, `price`, `image`, `available`) VALUES
(1, 1, 'Jollof Rice', 'Rice with chicken', 3500.00, '/pages/riz_gras.jpeg', 1),
(2, 1, 'Eru', 'Traditional eru meal', 3000.00, '/pages/eru_waterfufu.jpeg', 1),
(3, 2, 'Grilled Fish', 'Fish with plantains', 5000.00, '/pages/posson_braise_plantain.jpeg', 1),
(4, 2, 'attieke', 'attieke', 3500.00, '/pages/attieke.jpeg', 1),
(5, 3, 'Burger', 'Beef burger', 2000.00, '/pages/burger.jpeg', 1),
(6, 3, 'friedchicken', 'friedchicken', 5000.00, '/pages/poulet.jpeg', 1),
(7, 3, 'tacos', 'tacos', 2500.00, '/pages/tacos.jpeg', 1),
(8, 4, 'Pizza', 'Large pizza', 6000.00, '/pages/pizza.jpeg', 1),
(9, 4, 'plat royale', 'plat royale', 20000.00, '/pages/royale.jpeg', 1),
(10, 5, 'Ndole', 'Ndole with beef', 4000.00, '/pages/ndole_plaintain.jpeg', 1),
(11, 5, 'poisson braise', 'poisson braise', 4000.00, '/pages/braise.jpeg', 1),
(13, 16, 'ndole', NULL, 7000.00, '/uploads/menus/1783808918857-622387993.jpeg', 1);

-- --------------------------------------------------------

--
-- Table structure for table `menu_items`
--

DROP TABLE IF EXISTS `menu_items`;
CREATE TABLE IF NOT EXISTS `menu_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `restaurant_id` int NOT NULL,
  `name` varchar(255) NOT NULL,
  `image` varchar(255) DEFAULT NULL,
  `description` text,
  `price` decimal(10,2) DEFAULT NULL,
  `available` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `restaurant_id` (`restaurant_id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
CREATE TABLE IF NOT EXISTS `notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `restaurant_id` int DEFAULT NULL,
  `owner_id` int DEFAULT NULL,
  `type` varchar(50) DEFAULT NULL,
  `message` text,
  `is_read` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `restaurant_id` (`restaurant_id`),
  KEY `owner_id` (`owner_id`),
  KEY `user_id` (`user_id`)
) ENGINE=MyISAM AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `user_id`, `restaurant_id`, `owner_id`, `type`, `message`, `is_read`, `created_at`) VALUES
(1, 10, NULL, NULL, 'recipe_request', 'Your recipe \"class\" was not approved this time.', 1, '2026-06-28 19:18:13'),
(2, 11, NULL, NULL, 'owner_request', 'lola requested to become a restaurant owner (\"hhjjkk\"). Review it in your dashboard.', 1, '2026-06-28 19:18:52'),
(3, 10, NULL, NULL, 'owner_request', 'Your request to register \"hhjjkk\" was not approved: no rform', 1, '2026-06-28 19:20:08'),
(4, 11, NULL, NULL, 'owner_request', 'lola requested to become a restaurant owner (\"miranda\"). Review it in your dashboard.', 0, '2026-06-28 19:23:14'),
(5, 10, NULL, NULL, 'owner_request', 'Your request to register \"miranda\" was approved: it is a good place', 1, '2026-06-28 19:24:05'),
(6, NULL, 5, 9, 'order', 'Order made by admin - payment of 8000.00 FCFA received directly to your CamPay account.', 0, '2026-07-05 21:04:52'),
(7, 11, NULL, NULL, 'order', 'New paid order #7 (8000.00 FCFA) at chez mama kathy.', 0, '2026-07-05 21:04:52'),
(8, NULL, 5, 9, 'order', 'Order made by lola - payment of 8000.00 FCFA received directly to your CamPay account.', 0, '2026-07-05 22:03:07'),
(9, 11, NULL, NULL, 'order', 'New paid order #9 (8000.00 FCFA) at chez mama kathy.', 0, '2026-07-05 22:03:07'),
(10, 11, NULL, NULL, 'owner_request', 'miranda requested to become a restaurant owner (\"house\"). Review it in your dashboard.', 0, '2026-07-05 22:15:27'),
(11, NULL, 5, 9, 'order', 'Order made by lola - payment of 8000.00 FCFA received directly to your CamPay account.', 0, '2026-07-05 22:43:59'),
(12, 11, NULL, NULL, 'order', 'New paid order #10 (8000.00 FCFA) at chez mama kathy.', 0, '2026-07-05 22:43:59'),
(13, NULL, 16, 10, 'order', 'Order made by lola - payment of 7000.00 FCFA received directly to your CamPay account.', 1, '2026-07-05 22:53:34'),
(14, 11, NULL, NULL, 'order', 'New paid order #11 (7000.00 FCFA) at chez steve.', 0, '2026-07-05 22:53:55'),
(15, 11, NULL, NULL, 'owner_request', 'sebastien requested to become a restaurant owner (\"cnnnnnzzm\"). Review it in your dashboard.', 0, '2026-07-06 06:03:48'),
(16, NULL, 16, 10, 'order', 'Order made by sebastien - payment of 7000.00 FCFA received directly to your CamPay account.', 1, '2026-07-09 09:45:40'),
(17, 11, NULL, NULL, 'order', 'New paid order #12 (7000.00 FCFA) at chez steve.', 0, '2026-07-09 09:45:54'),
(18, 11, NULL, NULL, 'owner_request', 'lauraine requested to become a restaurant owner (\"chez lauraine\"). Review it in your dashboard.', 0, '2026-07-09 09:52:30'),
(19, 20, NULL, NULL, 'order', 'Your order #12 from chez steve is on its way!', 0, '2026-07-11 22:22:47'),
(20, 10, NULL, NULL, 'order', 'Your order #11 from chez steve is on its way!', 0, '2026-07-11 22:22:54'),
(21, 10, NULL, NULL, 'order', 'Your order #11 is complete! If there\'s a problem, you can report it from \"My Orders\" within the next 2 hours.', 0, '2026-07-11 22:23:00'),
(22, 20, NULL, NULL, 'order', 'Your order #12 is complete! If there\'s a problem, you can report it from \"My Orders\" within the next 2 hours.', 0, '2026-07-11 22:23:03'),
(23, NULL, 16, 10, 'dispute', 'A customer reported a problem with order #11. Payout is on hold until this is resolved.', 0, '2026-07-12 05:30:41'),
(24, NULL, 16, 10, 'order', 'Order made by admin - payment of 7000.00 FCFA received directly to your CamPay account.', 0, '2026-07-12 15:44:00'),
(25, 11, NULL, NULL, 'order', 'New paid order #13 (7000.00 FCFA) at chez steve.', 0, '2026-07-12 15:44:05'),
(26, 11, NULL, NULL, 'order', 'chez steve is now preparing your order #13.', 0, '2026-07-12 15:45:02'),
(27, 11, NULL, NULL, 'order', 'Your order #13 from chez steve is on its way!', 0, '2026-07-12 15:45:22'),
(28, 11, NULL, NULL, 'order', 'Your order #13 is complete! If there\'s a problem, you can report it from \"My Orders\" within the next 2 hours.', 0, '2026-07-12 15:46:33'),
(29, NULL, 16, 10, 'dispute', 'A customer reported a problem with order #13. Payout is on hold until this is resolved.', 0, '2026-07-12 15:46:58');

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
CREATE TABLE IF NOT EXISTS `orders` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `restaurant_id` int NOT NULL,
  `total_amount` decimal(10,2) DEFAULT NULL,
  `status` enum('pending','accepted','preparing','delivering','completed','cancelled') DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `settled_at` timestamp NULL DEFAULT NULL,
  `campay_reference` varchar(64) DEFAULT NULL,
  `delivery_lat` decimal(10,8) DEFAULT NULL,
  `delivery_lng` decimal(11,8) DEFAULT NULL,
  `delivery_address` varchar(255) DEFAULT NULL,
  `payment_status` enum('unpaid','paid','failed') NOT NULL DEFAULT 'unpaid',
  `stripe_session_id` varchar(255) DEFAULT NULL,
  `delivery_confirmed_at` datetime DEFAULT NULL,
  `delivery_confirmed_by` enum('customer','owner','admin') DEFAULT NULL,
  `completed_at` datetime DEFAULT NULL,
  `estimated_delivery_minutes` int DEFAULT NULL,
  `payout_status` enum('none','processing','paid_out','failed','disputed') NOT NULL DEFAULT 'none',
  `payout_reference` varchar(64) DEFAULT NULL,
  `payout_failure_reason` varchar(255) DEFAULT NULL,
  `disputed_at` datetime DEFAULT NULL,
  `dispute_reason` text,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`id`, `user_id`, `restaurant_id`, `total_amount`, `status`, `created_at`, `settled_at`, `campay_reference`, `delivery_lat`, `delivery_lng`, `delivery_address`, `payment_status`, `stripe_session_id`, `delivery_confirmed_at`, `delivery_confirmed_by`, `completed_at`, `estimated_delivery_minutes`, `payout_status`, `payout_reference`, `payout_failure_reason`, `disputed_at`, `dispute_reason`) VALUES
(1, 15, 2, 8500.00, 'pending', '2026-06-22 12:46:00', NULL, NULL, NULL, NULL, NULL, 'unpaid', NULL, NULL, NULL, NULL, NULL, 'none', NULL, NULL, NULL, NULL),
(2, 11, 5, 4000.00, 'pending', '2026-06-28 19:47:42', NULL, NULL, NULL, NULL, NULL, 'unpaid', NULL, NULL, NULL, NULL, NULL, 'none', NULL, NULL, NULL, NULL),
(3, 10, 3, 5000.00, 'pending', '2026-06-29 09:41:08', NULL, NULL, NULL, NULL, NULL, 'unpaid', NULL, NULL, NULL, NULL, NULL, 'none', NULL, NULL, NULL, NULL),
(4, 11, 5, 8000.00, 'pending', '2026-07-04 04:44:07', NULL, NULL, 4.25089370, 4.96582031, 'djeleng 5', 'unpaid', NULL, NULL, NULL, NULL, NULL, 'none', NULL, NULL, NULL, NULL),
(5, 11, 5, 8000.00, 'pending', '2026-07-04 04:44:24', NULL, NULL, 4.25089370, 4.96582031, 'djeleng 5', 'unpaid', NULL, NULL, NULL, NULL, NULL, 'none', NULL, NULL, NULL, NULL),
(6, 11, 5, 8000.00, 'pending', '2026-07-04 22:31:52', NULL, NULL, 5.47516200, 10.41229600, 'bastos', 'unpaid', NULL, NULL, NULL, NULL, NULL, 'none', NULL, NULL, NULL, NULL),
(7, 11, 5, 8000.00, 'accepted', '2026-07-05 21:04:45', NULL, '8271ca77-5fe9-4a00-9757-5eb738800308', 5.49399522, 10.44250488, NULL, 'paid', NULL, NULL, NULL, NULL, NULL, 'none', NULL, NULL, NULL, NULL),
(8, 10, 5, 8000.00, 'pending', '2026-07-05 21:39:01', NULL, NULL, 3.85351264, 11.49152756, NULL, 'unpaid', NULL, NULL, NULL, NULL, NULL, 'none', NULL, NULL, NULL, NULL),
(9, 10, 5, 8000.00, 'accepted', '2026-07-05 22:03:01', NULL, '7da2ef0e-541a-41d9-b5ac-62efb31cdcf8', 3.82816382, 11.45238876, NULL, 'paid', NULL, NULL, NULL, NULL, NULL, 'none', NULL, NULL, NULL, NULL),
(10, 10, 5, 8000.00, 'accepted', '2026-07-05 22:43:53', NULL, '8bda3120-6362-427a-9c28-aa88b7d914ce', 3.82576592, 11.45032883, NULL, 'paid', NULL, NULL, NULL, NULL, NULL, 'none', NULL, NULL, NULL, NULL),
(11, 10, 16, 7000.00, 'completed', '2026-07-05 22:53:28', '2026-07-07 06:27:31', '706fc38c-d80e-471e-a8b1-c17d3389bb90', 3.95780626, 11.10580444, NULL, 'paid', NULL, NULL, NULL, NULL, NULL, 'disputed', NULL, NULL, '2026-07-12 06:30:40', 'jjj'),
(12, 20, 16, 7000.00, 'completed', '2026-07-09 09:45:34', '2026-07-09 10:27:57', '7bef0479-54d8-402f-b066-ba0aa5c03e40', 5.46999697, 10.41680440, NULL, 'paid', NULL, NULL, NULL, NULL, NULL, 'none', NULL, NULL, NULL, NULL),
(13, 11, 16, 7000.00, 'completed', '2026-07-12 15:43:54', NULL, 'c8587632-89f9-405e-8985-a0ae5def0ef1', 3.83263578, 11.45041466, NULL, 'paid', NULL, NULL, NULL, '2026-07-12 16:46:33', NULL, 'disputed', NULL, NULL, '2026-07-12 16:46:58', 'i never recieve');

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
CREATE TABLE IF NOT EXISTS `order_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` int NOT NULL,
  `menu_id` int NOT NULL,
  `quantity` int DEFAULT '1',
  `price` decimal(10,2) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `order_items`
--

INSERT INTO `order_items` (`id`, `order_id`, `menu_id`, `quantity`, `price`) VALUES
(1, 1, 3, 1, 5000.00),
(2, 1, 4, 1, 3500.00),
(3, 2, 10, 1, 4000.00),
(4, 3, 6, 1, 5000.00),
(5, 4, 10, 1, 4000.00),
(6, 4, 11, 1, 4000.00),
(7, 5, 10, 1, 4000.00),
(8, 5, 11, 1, 4000.00),
(9, 6, 10, 1, 4000.00),
(10, 6, 11, 1, 4000.00),
(11, 7, 10, 1, 4000.00),
(12, 7, 11, 1, 4000.00),
(13, 8, 10, 1, 4000.00),
(14, 8, 11, 1, 4000.00),
(15, 9, 10, 1, 4000.00),
(16, 9, 11, 1, 4000.00),
(17, 10, 10, 1, 4000.00),
(18, 10, 11, 1, 4000.00),
(19, 11, 12, 1, 7000.00),
(20, 12, 12, 1, 7000.00),
(21, 13, 13, 1, 7000.00);

-- --------------------------------------------------------

--
-- Table structure for table `owner_profiles`
--

DROP TABLE IF EXISTS `owner_profiles`;
CREATE TABLE IF NOT EXISTS `owner_profiles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `owner_id` int NOT NULL,
  `avatar` varchar(255) DEFAULT NULL,
  `cover_image` varchar(255) DEFAULT NULL,
  `bio` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `owner_requests`
--

DROP TABLE IF EXISTS `owner_requests`;
CREATE TABLE IF NOT EXISTS `owner_requests` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `restaurant_name` varchar(150) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `description` text,
  `status` enum('pending','approved','rejected') DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `admin_reason` text,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`)
) ENGINE=MyISAM AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `owner_requests`
--

INSERT INTO `owner_requests` (`id`, `user_id`, `restaurant_name`, `phone`, `description`, `status`, `created_at`, `admin_reason`) VALUES
(1, 10, 'hhjjkk', '698099988', 'jiiioo', 'rejected', '2026-06-28 19:18:52', 'no rform'),
(2, 10, 'miranda', '698081022', 'it is a good restaurant', 'approved', '2026-06-28 19:23:14', 'it is a good place'),
(3, 19, 'house', '698081022', 'ejduudie', 'pending', '2026-07-05 22:15:27', NULL),
(4, 20, 'cnnnnnzzm', '698081022', 'sjkksklsla', 'pending', '2026-07-06 06:03:48', NULL),
(5, 21, 'chez lauraine', '698081022', 'it is a place to be', 'pending', '2026-07-09 09:52:30', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `recipes`
--

DROP TABLE IF EXISTS `recipes`;
CREATE TABLE IF NOT EXISTS `recipes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `youtube_id` varchar(100) DEFAULT NULL,
  `calories` int DEFAULT NULL,
  `preparation_time` int DEFAULT NULL,
  `difficulty` varchar(50) DEFAULT NULL,
  `instructions` longtext,
  `categories` varchar(100) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `recipes`
--

INSERT INTO `recipes` (`id`, `name`, `image`, `youtube_id`, `calories`, `preparation_time`, `difficulty`, `instructions`, `categories`) VALUES
(1, 'Crêpes au chocolat', '/pages/$60.jpeg', 'H7eVIUXzCVw', 280, 30, 'Facile', 'Mélanger 200g de farine, 2 oeufs, 30cl de lait, 20g de cacao en poudre, 20g de sucre, 30g de beurre fondu et une pincée de sel. Laisser reposer 30 min. Cuire chaque crêpe 2 min de chaque côté dans une poêle légèrement beurrée. Servir avec de la pâte à tartiner ou du chocolat fondu.', 'dessert'),
(2, 'Jus naturel d\'ananas', '/pages/jusananas.jpeg', 'cp9E1-Q3usc', 120, 10, 'Facile', 'Éplucher et couper un ananas mûr en morceaux. Mixer avec un peu d\'eau froide. Filtrer à travers un tamis. Ajouter du sucre selon goût et du gingembre râpé pour plus de saveur. Servir très frais avec des glaçons.', 'drink'),
(3, 'Attiéké au poisson frit', '/pages/attieke.jpeg', '6x5EClTyonE', 420, 40, 'Moyen', 'Hydrater l\'attiéké avec de l\'eau tiède et cuire à la vapeur 20 min. Égrener à la fourchette avec sel et huile. Mariner le poisson avec ail, oignon, sel, piment. Frire dans l\'huile chaude jusqu\'à dorure. Préparer une sauce tomate-oignon. Dresser : attiéké, poisson, sauce, piment.', 'meal'),
(4, 'Banga Stew avec Water Fufu', '/pages/BangaStew.jpeg', 'W-jE_-Df6lw', 580, 90, 'Difficile', 'Faire bouillir les noix de palme et piler pour extraire le jus. Cuire le boeuf et le poisson fumé avec oignons, sel, piment camerounais, crayfish. Ajouter le jus de palme et les épices banga. Laisser mijoter 40 min. Pour le water fufu : fermenter le manioc 3 jours, égoutter, cuire à la vapeur en pétrissant jusqu\'à obtenir une pâte lisse et élastique.', 'meal'),
(5, 'Beignets haricots', '/pages/BH.jpeg', 'jQHQQeXB5vc', 350, 45, 'Moyen', 'Tremper les haricots à œil noir une nuit. Les égoutter et retirer les peaux en frottant. Mixer en pâte épaisse avec oignon, piment, sel et épices. Battre la pâte pour l\'aérer. Faire frire des boulettes dans l\'huile chaude à 180°C jusqu\'à dorure. Égoutter sur papier absorbant. Servir chaud.', 'meal'),
(6, 'Jus de baobab', '/pages/jus_baobab.jpeg', 'rm98OxZLhsQ', 90, 10, 'Facile', 'Délayer 2 à 3 cuillères à soupe de poudre de baobab dans 500ml d\'eau froide. Bien mélanger. Filtrer si nécessaire. Ajouter du sucre selon goût. Ajouter du lait concentré sucré pour une version crémeuse. Servir frais avec des glaçons. Très riche en vitamine C et calcium.', 'drink'),
(7, 'Egusi Pudding avec Plantain', '/pages/egusi_pudding.jpeg', 'E4tk5G9rhhc', 490, 120, 'Difficile', 'Mixer les graines d\'egusi en poudre fine. Mélanger avec bouillon de boeuf, blancs de poivre, gingembre, oeufs battus, crayfish, poisson fumé et cubes de boeuf cuits. Obtenir une pâte épaisse. Emballer des portions dans des feuilles de bananier ramollies. Cuire à la vapeur 2 heures. Servir avec des plantains bouillis mi-mûrs.', 'meal'),
(8, 'Jus de carotte', '/pages/jus_carrot.jpeg', 'Df8rQoXl0Dw', 80, 10, 'Facile', 'Éplucher et couper 4 grosses carottes. Mixer avec 250ml d\'eau, le jus d\'un citron et 1 cm de gingembre frais. Filtrer. Ajouter du miel selon goût. On peut aussi ajouter de l\'ananas pour plus de douceur. Servir très frais. Excellent pour la vue et riche en bêta-carotène.', 'drink'),
(9, 'Taro avec sauce jaune', '/pages/taro_sauce_jaune.jpeg', '_h1c91MUNlg', 450, 60, 'Moyen', 'Éplucher et couper les taros en morceaux. Cuire à l\'eau salée 30 min. Pour la sauce jaune : faire revenir oignons et ail dans l\'huile de palme. Ajouter tomates, piment, cubes, viande de boeuf et crevettes. Incorporer les feuilles de macabo écrasées ou la pâte d\'arachide pour la couleur jaune. Cuire 20 min. Servir le taro nappé de la sauce.', 'meal'),
(10, 'Cookies au chocolat', '/pages/cookies_chocolat.jpeg', 'WHRfGOni144', 320, 25, 'Facile', 'Mélanger 125g de beurre mou avec 100g de sucre brun et 1 oeuf. Ajouter 200g de farine, 1/2 sachet de levure, une pincée de sel. Incorporer 150g de pépites de chocolat. Former des boules sur une plaque. Cuire 12 min à 180°C. Les cookies doivent rester moelleux au centre. Laisser refroidir avant de déguster.', 'dessert'),
(11, 'Gâteau au chocolat', '/pages/gateau_chocolat.jpeg', '9ZOEZ-iC6z4', 380, 50, 'Moyen', 'Faire fondre 200g de chocolat noir avec 150g de beurre. Mélanger avec 4 oeufs et 150g de sucre. Ajouter 80g de farine tamisée. Verser dans un moule beurré. Cuire 25 min à 180°C. Le coeur doit rester légèrement fondant. Démouler tiède et saupoudrer de cacao ou napper de ganache.', 'dessert'),
(12, 'Eru avec garri', '/pages/eru_waterfufu.jpeg', 'zuCriEMBlg4', 520, 90, 'Difficile', 'Couper finement les feuilles d\'okok/eru. Faire chauffer l\'huile de palme rouge dans une grande casserole. Ajouter les crevettes séchées, le boeuf coupé en morceaux, le poisson fumé et les écrevisses. Cuire 15 min. Ajouter les feuilles d\'eru et bien mélanger. Incorporer le waterleaf si disponible. Cuire encore 20 min. Servir avec le water fufu chaud.', 'meal'),
(13, 'Escargots sautés', '/pages/escargots_sautes.jpeg', 'GXZw4IXW4IU', 310, 45, 'Moyen', 'Nettoyer soigneusement les escargots au citron et au sel. Faire bouillir 15 min avec ail et oignon. Égoutter. Dans une poêle, faire revenir ail haché, oignons, tomates et piments dans l\'huile. Ajouter les escargots et les épices africaines (djansang, pébé). Faire sauter à feu vif 10 min. Ajouter persil et gingembre. Servir chaud avec du bâton de manioc.', 'meal'),
(14, 'Folong à la morue fraîche et plantain', '/pages/folong_morue.jpeg', 'TyHQRSY2evY', 390, 60, 'Moyen', 'Dessaler la morue 24h dans l\'eau froide, changer l\'eau plusieurs fois. Blanchir les feuilles de folong 10 min dans l\'eau salée, égoutter et presser. Faire revenir oignons dans l\'huile de palme. Ajouter tomate, ail, gingembre et la morue égouttée, griller 5 min. Incorporer le folong et cuire 10-15 min. Servir avec les plantains mûrs bouillis ou frits.', 'meal'),
(15, 'Foutou banane sauce graine', '/pages/foutou_sauce_ graine.jpeg', 'vGHqcmHIUSY', 550, 75, 'Moyen', 'Sauce graine : verser la boîte de graines de palme dans une casserole. Faire revenir la viande avec oignons et sel. Ajouter la sauce graine tamisée avec eau, tomates et oignons entiers. Cuire 40 min. Ajouter crayfish, cube, piment. Laisser mijoter jusqu\'à ce que l\'huile remonte. Foutou : cuire plantains et manioc ensemble, piler en pâte homogène. Former des boules.', 'meal'),
(17, 'Gâteau à la noix de coco', '/pages/gateau_coco.jpeg', 'HuqAXhwr6MU', 360, 45, 'Moyen', 'Mélanger 200g de noix de coco râpée, 3 oeufs, 150g de sucre, 100g de beurre fondu, 150g de farine, 1 sachet de levure et 100ml de lait de coco. Verser dans un moule. Cuire 35 min à 180°C. Vérifier la cuisson avec un couteau. Laisser refroidir avant de démouler. Décorer avec des copeaux de noix de coco grillés.', 'dessert'),
(19, 'Smoothie banane et miel', '/pages/smoothie_banane_miel.jpeg', 'NFzL3-bugh4', 210, 5, 'Facile', 'Éplucher 2 bananes mûres et les couper en morceaux. Mixer avec 200ml de lait (ou lait de coco), 2 cuillères à soupe de miel, 1 cuillère de yaourt nature et une pincée de cannelle. Ajouter de la glace pilée. Mixer jusqu\'à consistance lisse et onctueuse. Servir immédiatement dans un grand verre.', 'drink'),
(20, 'Jus de bissap', '/pages/jus_ bissap.jpeg', 'qWyqgjqpb6M', 70, 15, 'Facile', 'Porter 1.5L d\'eau à ébullition. Ajouter 80g de fleurs d\'hibiscus séchées lavées. Éteindre et laisser infuser 15 min. Filtrer. Ajouter 100g de sucre, quelques feuilles de menthe fraîche et 1 cuillère d\'eau de fleur d\'oranger (optionnel). Laisser refroidir complètement. Servir très frais avec des glaçons.', 'drink'),
(21, 'Jus de gingembre au citron', '/pages/jus_gingembre_citron.jpeg', '9D6vOnN8OjA', 60, 15, 'Facile', 'Éplucher et couper 200g de gingembre frais en morceaux. Mixer avec 500ml d\'eau. Faire bouillir 500ml d\'eau supplémentaire et retirer du feu. Ajouter le jus de gingembre mixé. Presser 2 citrons dans la préparation. Laisser infuser jusqu\'à refroidissement. Filtrer, sucrer selon goût. Servir frais avec glaçons et menthe.', 'drink'),
(22, 'Koki (gâteau de haricots)', '/pages/koki.jpeg', 'qxDZyuzsqMk', 380, 90, 'Difficile', 'Tremper les haricots à oeil noir une nuit. Retirer les peaux en frottant. Mixer en pâte épaisse. Ajouter l\'huile de palme rouge, sel, piment, écrevisses et assaisonnements. Bien battre la pâte. Ramollir des feuilles de bananier sur flamme. Emballer des portions de pâte dans les feuilles en fermant hermétiquement. Cuire à la vapeur 1h30. Servir chaud avec du plantain.', 'meal'),
(23, 'Lait à la menthe (boisson)', '/pages/lait_menthe.jpeg', 'RBnklGdkpNA', 130, 5, 'Facile', 'Chauffer légèrement 500ml de lait sans bouillir. Ajouter une poignée de feuilles de menthe fraîche et laisser infuser 10 min. Filtrer. Ajouter 2 cuillères de sucre et une pincée de cannelle. Peut se servir chaud ou froid sur des glaçons. Ajouter un filet de sirop de menthe pour plus d\'intensité.', 'drink'),
(24, 'Ndolé au plantain mûr', '/pages/ndole_plaintain.jpeg', 'Dxx20A_1juM', 530, 80, 'Difficile', 'Faire bouillir les feuilles de ndolé 15 min pour enlever l\'amertume. Égoutter et presser. Faire revenir oignons, ail, gingembre dans l\'huile. Ajouter viande de boeuf et crevettes fraîches. Incorporer la pâte d\'arachides diluée avec du bouillon. Ajouter les feuilles de ndolé. Cuire 30 min à feu doux. Frire les plantains mûrs en tranches. Servir ensemble.', 'meal'),
(25, 'Ndomba de poisson', '/pages/ndomba_poisson.jpeg', '5p8ef50wVL8', 320, 50, 'Moyen', 'Nettoyer le poisson-chat. Écraser ail, oignons, tomate, djansang, pébé et piment en marinade. Badigeonner le poisson. Laisser mariner 1 heure. Tapisser une casserole ou des feuilles de bananier d\'odzom. Disposer le poisson avec sa marinade. Fermer hermétiquement. Cuire à la vapeur 20-25 min à feu doux. Servir avec du ntouba (bâton de manioc).', 'meal'),
(26, 'La Pina Colada maison', '/pages/opina_ colada.jpeg', 'ly12vsrm-y4', 230, 10, 'Facile', 'Mixer 100ml de lait de coco, 100ml de jus d\'ananas frais, 50ml de rhum blanc (optionnel), 1 tranche d\'ananas et de la glace pilée. Mixer jusqu\'à consistance crémeuse. Verser dans un verre. Décorer d\'un morceau d\'ananas et d\'une cerise. Servir immédiatement très frais.', 'drink'),
(27, 'Poisson braisé avec plantain frit', '/pages/posson_braise_plantain.jpeg', 'OK5n8jx3Dk0', 470, 50, 'Moyen', 'Nettoyer le maquereau ou tilapia. Faire une marinade : ail, oignon, djansang, sel, poivre, piment, cube maggi et huile. Entailler le poisson et badigeonner généreusement. Mariner 1h minimum. Cuire au grill ou au four à 200°C, 15 min chaque face. Couper les plantains mûrs en diagonale et frire dans l\'huile jusqu\'à dorure. Servir avec sauce pimentée et oignons.', 'meal'),
(28, 'Poulet mayo', '/pages/poulet_mayo.jpeg', 'jEitxQwVGi4', 520, 60, 'Moyen', 'Découper le poulet en morceaux. Faire une marinade épaisse avec de la mayonnaise, moutarde, ail haché, oignon, cube maggi, sel, poivre et piment. Enrober généreusement chaque morceau. Laisser mariner 2h au réfrigérateur. Cuire au four à 200°C 40 min, retourner à mi-cuisson. Gratiner 5 min pour une croûte dorée. Servir avec frites ou plantain.', 'meal'),
(29, 'Riz haricot poulet', '/pages/riz_haricot_poulet.jpeg', 'rvgRvQv6sjA', 490, 60, 'Moyen', 'Cuire les haricots rouges dans l\'eau salée jusqu\'à tendreté. Faire revenir le poulet coupé en morceaux avec oignons, ail, tomates, piment, cube et épices. Ajouter les haricots égouttés et de l\'eau. Ajouter le riz lavé. Cuire à feu doux 20 min en couvrant jusqu\'à absorption complète. Rectifier l\'assaisonnement. Servir garnir de légumes sautés.', 'meal'),
(30, 'Rôti de porc avec plantain', '/pages/roti_porc_plantain.jpeg', 'LSM2GFYjviE', 560, 90, 'Difficile', 'Piquer le rôti de porc et insérer des gousses d\'ail. Faire une marinade avec moutarde, ail, herbes de Provence, sel, poivre, sauce soja et huile. Badigeonner le rôti et laisser mariner 2h. Cuire au four 180°C, 1h30 en arrosant régulièrement. Faire bouillir les plantains verts avec sel et épices jusqu\'à tendreté. Trancher le rôti et servir avec les plantains et le jus de cuisson.', 'meal'),
(31, 'Riz gras camerounais', '/pages/riz_gras.jpeg', 'FF1au-Q4Rfw', 510, 55, 'Moyen', 'Faire revenir les morceaux de viande (boeuf ou poulet) dans l\'huile chaude. Ajouter oignons, ail, tomates fraîches, poivrons, carottes, piment et cubes maggi. Bien mélanger et cuire 10 min. Ajouter le riz lavé et de l\'eau en proportion 1:2. Couvrir et cuire à feu doux 20 min. Incorporer légumes (aubergine, chou) selon goût. Servir garni de viande et légumes.', 'meal'),
(32, 'Pistache sautée aux viandes', '/pages/pistache_viande.jpeg', '43hF_JuYaX4', 540, 70, 'Difficile', 'Tremper les graines de pistache africaine (courge). Les mixer ou broyer en pâte. Cuire les viandes (boeuf, poulet) avec oignons, ail, sel, piment et cube. Diluer la pâte de pistache avec le bouillon de viande. Ajouter la pistache diluée à la viande en remuant. Incorporer les écrevisses et gombo (optionnel). Cuire à feu doux 25 min en remuant régulièrement. Servir avec du couscous ou du plantain.', 'meal');

-- --------------------------------------------------------

--
-- Table structure for table `recipe_ingredients`
--

DROP TABLE IF EXISTS `recipe_ingredients`;
CREATE TABLE IF NOT EXISTS `recipe_ingredients` (
  `recipe_id` int NOT NULL,
  `ingredient_id` int NOT NULL,
  `quantity` varchar(100) DEFAULT NULL,
  `unit` varchar(100) DEFAULT NULL,
  `notes` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`recipe_id`,`ingredient_id`),
  KEY `ingredient_id` (`ingredient_id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `recipe_ingredients`
--

INSERT INTO `recipe_ingredients` (`recipe_id`, `ingredient_id`, `quantity`, `unit`, `notes`) VALUES
(1, 1, '200', 'g', NULL),
(1, 2, '20', 'g', 'cacao non sucré'),
(1, 3, '2', NULL, NULL),
(1, 4, '300', 'ml', NULL),
(1, 5, '30', 'g', 'fondu'),
(1, 6, '20', 'g', NULL),
(2, 7, '1', NULL, 'mûr'),
(2, 8, '10', 'g', 'râpé, optionnel'),
(2, 6, '2', 'tbsp', 'selon goût'),
(3, 9, '400', 'g', NULL),
(3, 10, '500', 'g', 'maquereau ou tilapia'),
(3, 12, '2', NULL, NULL),
(3, 13, '1', NULL, NULL),
(3, 45, '3', NULL, 'gousses'),
(3, 14, '1', NULL, 'selon goût'),
(4, 15, '1', 'kg', 'noix de palme fraiches ou boîte'),
(4, 16, '500', 'g', NULL),
(4, 17, '200', 'g', NULL),
(4, 18, '50', 'g', NULL),
(4, 13, '1', NULL, NULL),
(4, 14, '1', NULL, 'piment camerounais'),
(4, 32, '500', 'g', 'pour le water fufu'),
(5, 19, '500', 'g', 'haricots à oeil noir'),
(5, 13, '1', NULL, NULL),
(5, 14, '1', NULL, NULL),
(5, 11, '500', 'ml', 'pour la friture'),
(6, 20, '3', 'tbsp', 'poudre de baobab'),
(6, 6, '2', 'tbsp', 'selon goût'),
(6, 4, '200', 'ml', 'optionnel, pour version crémeuse'),
(7, 21, '500', 'g', 'graines d\'egusi moulues'),
(7, 16, '300', 'g', 'cuit en cubes'),
(7, 17, '150', 'g', 'émietté'),
(7, 18, '50', 'g', NULL),
(7, 3, '2', NULL, 'battus'),
(7, 31, '4', NULL, 'mi-mûrs, bouillis'),
(8, 22, '400', 'g', '4 grosses carottes'),
(8, 8, '1', 'cm', NULL),
(8, 37, '1', NULL, 'jus'),
(8, 35, '1', 'tbsp', 'optionnel'),
(9, 23, '800', 'g', NULL),
(9, 16, '400', 'g', NULL),
(9, 18, '50', 'g', NULL),
(9, 11, '50', 'ml', NULL),
(9, 12, '3', NULL, NULL),
(9, 13, '2', NULL, NULL),
(10, 1, '200', 'g', NULL),
(10, 5, '125', 'g', 'mou'),
(10, 24, '150', 'g', NULL),
(10, 6, '100', 'g', 'sucre brun'),
(10, 3, '1', NULL, NULL),
(11, 2, '200', 'g', 'chocolat noir fondu'),
(11, 5, '150', 'g', NULL),
(11, 3, '4', NULL, NULL),
(11, 6, '150', 'g', NULL),
(11, 1, '80', 'g', NULL),
(12, 27, '500', 'g', 'finement coupées'),
(12, 11, '100', 'ml', NULL),
(12, 16, '400', 'g', NULL),
(12, 17, '200', 'g', NULL),
(12, 18, '80', 'g', NULL),
(13, 28, '600', 'g', 'bien nettoyés'),
(13, 45, '4', NULL, 'gousses'),
(13, 13, '2', NULL, NULL),
(13, 12, '2', NULL, NULL),
(13, 14, '2', NULL, NULL),
(13, 8, '5', 'g', NULL),
(14, 29, '500', 'g', NULL),
(14, 30, '400', 'g', 'dessalée 24h'),
(14, 31, '3', NULL, 'mûrs'),
(14, 13, '2', NULL, NULL),
(14, 12, '2', NULL, NULL),
(14, 11, '50', 'ml', NULL),
(15, 15, '1', NULL, 'boîte de graines de palme'),
(15, 16, '500', 'g', 'jarret de boeuf'),
(15, 40, '300', 'g', 'fumé, optionnel'),
(15, 18, '30', 'g', NULL),
(15, 31, '3', NULL, 'pour le foutou'),
(15, 32, '200', 'g', 'pour le foutou'),
(16, 1, '300', 'g', NULL),
(16, 3, '2', NULL, NULL),
(16, 6, '100', 'g', NULL),
(16, 4, '150', 'ml', 'tiède'),
(16, 5, '30', 'g', 'fondu'),
(17, 42, '200', 'g', NULL),
(17, 43, '100', 'ml', NULL),
(17, 3, '3', NULL, NULL),
(17, 6, '150', 'g', NULL),
(17, 5, '100', 'g', 'fondu'),
(17, 1, '150', 'g', NULL),
(18, 29, '400', 'g', 'feuilles de folong'),
(18, 33, '400', 'g', 'pour le fufu'),
(18, 16, '400', 'g', NULL),
(18, 11, '50', 'ml', NULL),
(18, 18, '50', 'g', NULL),
(19, 34, '2', NULL, 'très mûres'),
(19, 35, '2', 'tbsp', NULL),
(19, 4, '200', 'ml', 'ou lait de coco'),
(20, 36, '80', 'g', 'fleurs séchées'),
(20, 6, '100', 'g', NULL),
(20, 48, '10', 'g', NULL),
(21, 8, '200', 'g', NULL),
(21, 37, '2', NULL, NULL),
(21, 6, '3', 'tbsp', 'selon goût'),
(21, 48, '5', 'g', 'optionnel'),
(22, 19, '600', 'g', 'haricots à oeil noir'),
(22, 11, '100', 'ml', NULL),
(22, 14, '1', NULL, NULL),
(22, 18, '30', 'g', NULL),
(23, 4, '500', 'ml', NULL),
(23, 48, '20', 'g', 'feuilles fraîches'),
(23, 6, '2', 'tbsp', NULL),
(24, 25, '500', 'g', 'feuilles fraîches'),
(24, 26, '250', 'g', NULL),
(24, 16, '400', 'g', NULL),
(24, 18, '100', 'g', 'crevettes fraîches'),
(24, 31, '3', NULL, 'mûrs, frits'),
(25, 10, '1', NULL, 'poisson-chat entier'),
(25, 45, '4', NULL, 'gousses'),
(25, 13, '2', NULL, NULL),
(25, 12, '2', NULL, NULL),
(25, 14, '2', NULL, NULL),
(25, 8, '5', 'g', NULL),
(26, 43, '100', 'ml', NULL),
(26, 7, '100', 'ml', 'jus frais'),
(26, 46, '50', 'ml', 'optionnel'),
(27, 10, '2', NULL, 'poissons entiers'),
(27, 45, '4', NULL, 'gousses'),
(27, 13, '1', NULL, NULL),
(27, 14, '2', NULL, NULL),
(27, 8, '5', 'g', NULL),
(27, 31, '3', NULL, 'mûrs, frits'),
(28, 40, '1', 'kg', 'découpé en morceaux'),
(28, 47, '150', 'g', NULL),
(28, 45, '4', NULL, 'gousses, hachées'),
(28, 13, '1', NULL, NULL),
(28, 14, '1', NULL, NULL),
(29, 39, '400', 'g', NULL),
(29, 38, '300', 'g', 'haricots rouges cuits'),
(29, 40, '500', 'g', NULL),
(29, 12, '3', NULL, NULL),
(29, 13, '2', NULL, NULL),
(29, 45, '3', NULL, NULL),
(30, 41, '1', 'kg', 'rôti de porc'),
(30, 45, '6', NULL, 'gousses'),
(30, 31, '4', NULL, 'verts, bouillis'),
(30, 8, '10', 'g', NULL),
(31, 39, '500', 'g', NULL),
(31, 40, '500', 'g', 'ou boeuf'),
(31, 12, '4', NULL, NULL),
(31, 13, '2', NULL, NULL),
(31, 45, '4', NULL, NULL),
(31, 11, '50', 'ml', NULL),
(32, 44, '500', 'g', 'graines de pistache africaine'),
(32, 16, '400', 'g', NULL),
(32, 40, '300', 'g', NULL),
(32, 18, '80', 'g', NULL),
(32, 13, '2', NULL, NULL),
(32, 45, '4', NULL, NULL),
(32, 14, '2', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `recipe_requests`
--

DROP TABLE IF EXISTS `recipe_requests`;
CREATE TABLE IF NOT EXISTS `recipe_requests` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  `description` text,
  `category` varchar(100) DEFAULT NULL,
  `ingredients` longtext,
  `instructions` longtext,
  `image` varchar(255) DEFAULT NULL,
  `status` enum('pending','approved','rejected') DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `youtube_url` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `recipe_requests`
--

INSERT INTO `recipe_requests` (`id`, `user_id`, `name`, `description`, `category`, `ingredients`, `instructions`, `image`, `status`, `created_at`, `youtube_url`) VALUES
(1, 10, 'class', 'sksksks', NULL, 'sjjsksk', 'jsjsks', 'kks', 'rejected', '2026-06-28 19:17:31', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `restaurants`
--

DROP TABLE IF EXISTS `restaurants`;
CREATE TABLE IF NOT EXISTS `restaurants` (
  `id` int NOT NULL AUTO_INCREMENT,
  `owner_id` int NOT NULL,
  `name` varchar(150) NOT NULL,
  `description` text,
  `address` varchar(255) DEFAULT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `average_rating` decimal(2,1) DEFAULT '0.0',
  `status` enum('active','closed') DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `latitude` decimal(10,8) DEFAULT NULL,
  `longitude` decimal(11,8) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `owner_id` (`owner_id`)
) ENGINE=MyISAM AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `restaurants`
--

INSERT INTO `restaurants` (`id`, `owner_id`, `name`, `description`, `address`, `phone`, `image`, `average_rating`, `status`, `created_at`, `latitude`, `longitude`) VALUES
(1, 8, 'Chez Michael', 'Traditional African cuisine', 'Yaounde Centre', '677111111', '/restaurant/1.jpg', 4.5, 'active', '2026-06-13 13:47:05', 3.87670000, 11.52130000),
(2, 8, 'Michael Grill', 'Grilled chicken and fish', 'Bastos', '677222222', '/restaurant/2.jpg', 4.7, 'active', '2026-06-13 13:47:05', 3.88950000, 11.51080000),
(3, 4, 'Express Food', 'Fast food and snacks', 'Mvan', '677333333', '/restaurant/3.jpg', 4.2, 'active', '2026-06-13 13:47:05', 3.84830000, 11.51470000),
(4, 5, 'Royal Taste', 'Premium dining experience', 'Essos', '677555555', '/restaurant/5.jpg', 4.6, 'active', '2026-06-13 13:47:05', 3.87060000, 11.52890000),
(16, 10, 'chez steve', 'a good place', 'logpom', '69808122', '/uploads/restaurants/1783832048245-200143828.jpeg', 0.0, 'active', '2026-07-05 22:47:16', 5.47880960, 10.41367040),
(5, 9, 'chez mama kathy', 'Premium dining experience', 'Essos', '677555555', '/restaurant/4.jpg', 4.6, 'active', '2026-06-13 13:48:11', 3.87060000, 11.52890000);

-- --------------------------------------------------------

--
-- Table structure for table `restaurant_images`
--

DROP TABLE IF EXISTS `restaurant_images`;
CREATE TABLE IF NOT EXISTS `restaurant_images` (
  `id` int NOT NULL AUTO_INCREMENT,
  `restaurant_id` int NOT NULL,
  `image` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
CREATE TABLE IF NOT EXISTS `reviews` (
  `id` int NOT NULL AUTO_INCREMENT,
  `restaurant_id` int NOT NULL,
  `user_id` int NOT NULL,
  `rating` int DEFAULT NULL,
  `comment` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `restaurant_id` (`restaurant_id`),
  KEY `user_id` (`user_id`)
) ;

--
-- Dumping data for table `reviews`
--

INSERT INTO `reviews` (`id`, `restaurant_id`, `user_id`, `rating`, `comment`, `created_at`) VALUES
(1, 1, 2, 5, 'Excellent service', '2026-06-14 20:59:39'),
(2, 2, 3, 4, 'Good food', '2026-06-14 20:59:39'),
(3, 3, 4, 5, 'Amazing restaurant', '2026-06-14 20:59:39'),
(4, 4, 5, 3, 'Average experience', '2026-06-14 20:59:39'),
(5, 5, 2, 5, 'Loved it', '2026-06-14 20:59:39');

-- --------------------------------------------------------

--
-- Table structure for table `saved_recipes`
--

DROP TABLE IF EXISTS `saved_recipes`;
CREATE TABLE IF NOT EXISTS `saved_recipes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `recipe_id` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_recipe_unique` (`user_id`,`recipe_id`),
  KEY `user_id` (`user_id`),
  KEY `recipe_id` (`recipe_id`)
) ENGINE=MyISAM AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `saved_recipes`
--

INSERT INTO `saved_recipes` (`id`, `user_id`, `recipe_id`, `created_at`) VALUES
(1, 10, 3, '2026-06-22 12:37:57'),
(2, 11, 4, '2026-06-22 13:51:47'),
(3, 17, 3, '2026-06-22 13:54:57'),
(4, 17, 7, '2026-06-22 13:58:21'),
(5, 11, 3, '2026-06-27 21:04:00');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
CREATE TABLE IF NOT EXISTS `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(100) NOT NULL,
  `phone` varchar(100) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `role` enum('admin','owner','client') DEFAULT 'client',
  `status` enum('active','blocked') DEFAULT 'active',
  `ai_subscribed` tinyint(1) NOT NULL DEFAULT '0',
  `ai_subscribed_at` timestamp NULL DEFAULT NULL,
  `reminders_enabled` tinyint(1) NOT NULL DEFAULT '0',
  `breakfast_time` time DEFAULT NULL,
  `lunch_time` time DEFAULT NULL,
  `dinner_time` time DEFAULT NULL,
  `ai_subscription_expires_at` timestamp NULL DEFAULT NULL,
  `ai_stripe_subscription_id` varchar(255) DEFAULT NULL,
  `owner_subscribed` tinyint(1) NOT NULL DEFAULT '0',
  `owner_subscription_expires_at` timestamp NULL DEFAULT NULL,
  `owner_stripe_subscription_id` varchar(255) DEFAULT NULL,
  `ai_subscription_phone` varchar(20) DEFAULT NULL,
  `owner_subscription_phone` varchar(20) DEFAULT NULL,
  `ai_free_questions_used` int DEFAULT '0',
  `reset_code_hash` varchar(255) DEFAULT NULL,
  `reset_code_expires` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=MyISAM AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `email`, `password`, `phone`, `created_at`, `role`, `status`, `ai_subscribed`, `ai_subscribed_at`, `reminders_enabled`, `breakfast_time`, `lunch_time`, `dinner_time`, `ai_subscription_expires_at`, `ai_stripe_subscription_id`, `owner_subscribed`, `owner_subscription_expires_at`, `owner_stripe_subscription_id`, `ai_subscription_phone`, `owner_subscription_phone`, `ai_free_questions_used`, `reset_code_hash`, `reset_code_expires`) VALUES
(2, 'lauraine', 'laurainemiranda@gmail.com', '$2b$10$oEGNAiOZBzZMOmGWH61i1enAUMFEp.HpuNVaEJcJ3lV6t1d/HxXZ.', '698081022', '2026-06-08 01:15:47', 'client', 'active', 0, NULL, 0, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL, 0, NULL, NULL),
(3, 'mark', 'mark@gmail.com', '$2b$10$9B0Kr1Ak5EyHeoKmL/g9H.uzbkJSa8jxmsjIjH6Nv9DodQiGkGxU.', '656814056', '2026-06-08 08:24:44', 'client', 'active', 0, NULL, 0, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL, 0, NULL, NULL),
(11, 'admin', 'admin@gmail.com', '$2b$10$qveGT91Q7OJXcbDsfrjebuFs8NVYVN.4SSZwM34Ya1JSWm1fa8dhu', '', '2026-06-16 14:55:15', 'admin', 'active', 1, '2026-07-12 07:59:46', 0, NULL, NULL, NULL, '2026-08-12 07:59:47', NULL, 0, NULL, NULL, '237698081022', NULL, 3, NULL, NULL),
(10, 'lola', 'lola@gmail.com', '$2b$10$Xwm0T0OXRJEVTUed9037s.IAW1tRtGbpB.J3j0Rv4Tqi3vGgRH.2G', '69808234', '2026-06-15 10:39:18', 'owner', 'active', 1, '2026-07-12 09:30:50', 0, NULL, NULL, NULL, '2026-08-12 09:30:51', NULL, 1, '2026-08-05 21:07:38', NULL, '237698081022', '237698081022', 3, NULL, NULL),
(15, 'jiz', 'jiz@gmail.com', '$2b$10$5Qn/7RhsIJA9P6wsg0b5cua0iXKcNaQ3DwxjmtxMCqjphC96lCGVO', '1234567', '2026-06-22 12:38:51', 'client', 'active', 0, NULL, 0, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL, 0, NULL, NULL),
(16, 'karelle', 'karelle@gmail', '$2b$10$XGCWlc8k3sFf0Y58mGTb7.x6pQnOEgmdv5w.H7p0ziTWQ23klMXQK', '698081022', '2026-06-22 13:52:33', 'client', 'active', 0, NULL, 0, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL, 0, NULL, NULL),
(17, 'lune', 'lune@gmail.com', '$2b$10$A1fhXQPggecr3LT0vaSPCOUD2aPCUP0hlDi.C8tHnhq5FnsczZoR2', '698245322', '2026-06-22 13:54:25', 'client', 'active', 0, NULL, 0, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL, 0, NULL, NULL),
(18, 'megne', 'megne@gmail.com', '$2b$10$jYs7Rg12x/ES5iKnAgU6PemnClFC1yVeej94Z.DBt.LkeuQtauZV2', '698081022', '2026-06-30 20:34:03', 'client', 'active', 0, NULL, 0, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL, 0, NULL, NULL),
(19, 'miranda', 'miranda@gmail.com', '$2b$10$esYD7xWsTL6Pa0iYvyZAau6tMLFDfVGcVSxQpDZvnCo84XOJthloq', '698081022', '2026-07-05 22:13:55', 'client', 'active', 0, NULL, 0, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL, 0, NULL, NULL),
(20, 'sebastien', 'sebastien@gmail.com', '$2b$10$ySVkwC9Wc72MndHQXu8jbOeWIn6HQ/y5av4h71hGC8UKeBbTKo2Oe', '698081022', '2026-07-06 06:02:59', 'client', 'active', 0, NULL, 0, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL, 0, NULL, NULL),
(21, 'lauraine', 'laurainemiranda99@icloud.com', '$2b$10$yOsV.lUtOM6YHD1o/51bcOzfzWbea3LVSYGSKSXc/8eqSV2cnw1pe', '621975377', '2026-07-09 09:51:10', 'client', 'active', 0, NULL, 0, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL, 0, '$2b$10$mtIASu9z/Nie3ugC0.7t/OFjMBxeWVMDfspxOYmmi.mCj7SoiAtPa', '2026-07-09 11:28:33'),
(22, 'miranda', 'mirandalauraine99@icloud.com', '$2b$10$klRkIoncUL/9YPJTzZbXOeS5LGTpfXaLyqGslX2lwx5ee838/pjRm', '656815083', '2026-07-11 20:24:23', 'client', 'active', 0, NULL, 0, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL, 0, NULL, NULL);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
