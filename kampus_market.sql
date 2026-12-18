-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Dec 15, 2026 at 06:27 PM
-- Server version: 8.0.30
-- PHP Version: 8.1.10

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `kampus_market`
--

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` int NOT NULL,
  `user_id` int DEFAULT NULL,
  `title` varchar(180) NOT NULL,
  `price` bigint NOT NULL DEFAULT '0',
  `category` varchar(100) NOT NULL DEFAULT 'Preloved',
  `condition_status` varchar(80) NOT NULL DEFAULT 'Kondisi baik',
  `location` varchar(120) NOT NULL DEFAULT 'Kampus 1 UNJAYA',
  `is_nego` tinyint(1) NOT NULL DEFAULT '1',
  `whatsapp` varchar(30) NOT NULL DEFAULT '6281234567890',
  `seller` varchar(120) NOT NULL DEFAULT 'Mahasiswa UNJAYA',
  `seller_npm` varchar(40) DEFAULT NULL,
  `prodi` varchar(100) NOT NULL DEFAULT 'Sistem Informasi',
  `description` text,
  `image_url` varchar(255) DEFAULT NULL,
  `images_json` longtext,
  `views` int NOT NULL DEFAULT '14',
  `stock` int NOT NULL DEFAULT '1',
  `weight` varchar(30) NOT NULL DEFAULT '500g',
  `rating` decimal(2,1) DEFAULT '4.9',
  `sold` int NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `user_id`, `title`, `price`, `category`, `condition_status`, `location`, `is_nego`, `whatsapp`, `seller`, `seller_npm`, `prodi`, `description`, `image_url`, `images_json`, `views`, `stock`, `weight`, `rating`, `sold`, `created_at`) VALUES
(1, 1, 'efaf', 22, 'Buku & Alat tulis', 'Seperti Baru (Mulus 99%)', 'Kampus 1 UNJAYA', 0, '081212570041', 'FRENSISKO', '252103002', 'Sistem Informasi (S-1)', 'wcwdc\n[Brand: eafeaf | Kelengkapan: efe]', '/uploads/1797319983146-777333796.jpeg', '[\"/uploads/1797319983146-777333796.jpeg\"]', 14, 1, '500g', '4.9', 0, '2026-12-15 07:33:03');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int NOT NULL,
  `name` varchar(120) NOT NULL,
  `email` varchar(150) NOT NULL,
  `npm` varchar(40) DEFAULT NULL,
  `prodi` varchar(100) NOT NULL DEFAULT 'Sistem Informasi',
  `whatsapp` varchar(30) DEFAULT NULL,
  `password_hash` varchar(255) NOT NULL,
  `avatar_url` mediumtext,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `npm`, `prodi`, `whatsapp`, `password_hash`, `created_at`) VALUES
(1, 'FRENSISKO', '252103002@student.unjaya.ac.id', '252103002', 'Sistem Informasi (S-1)', '081212570041', '$2b$10$hHYJ0o5je9AKv.acBmJzh.O/pqM/XAclnO5.wzdyN2MyiI5SJJ3NO', '2026-12-02 06:16:05');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_products_user` (`user_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `fk_products_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
