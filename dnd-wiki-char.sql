-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Vært: mariadb
-- Genereringstid: 07. 12 2026 kl. 10:46:36
-- Serverversion: 10.6.20-MariaDB-ubu2004
-- PHP-version: 8.3.26

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `dnd`
--

-- --------------------------------------------------------

--
-- Struktur-dump for tabellen `characters`
--

CREATE TABLE `characters` (
  `character_pk` char(32) NOT NULL,
  `user_fk` char(32) NOT NULL,
  `character_name` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur-dump for tabellen `character_sheets`
--

CREATE TABLE `character_sheets` (
  `character_fk` char(32) NOT NULL,
  `sheet` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`sheet`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur-dump for tabellen `entry_context`
--

CREATE TABLE `entry_context` (
  `source_entry_fk` char(32) NOT NULL,
  `target_entry_fk` char(32) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur-dump for tabellen `entry_details`
--

CREATE TABLE `entry_details` (
  `detail_pk` char(32) NOT NULL,
  `entry_fk` char(32) NOT NULL,
  `detail_title` varchar(255) NOT NULL,
  `detail_value` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Stand-in-struktur for visning `entry_full`
-- (Se nedenfor for det aktuelle view)
--
CREATE TABLE `entry_full` (
`entry_pk` char(32)
,`entry_name` varchar(255)
,`category_fk` char(32)
,`details` mediumtext
,`context` mediumtext
,`blocks` mediumtext
);

-- --------------------------------------------------------

--
-- Struktur-dump for tabellen `roles`
--

CREATE TABLE `roles` (
  `role_pk` varchar(32) NOT NULL,
  `role_name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Data dump for tabellen `roles`
--

INSERT INTO `roles` (`role_pk`, `role_name`) VALUES
('1', 'user'),
('2', 'admin'),
('3', 'dm');

-- --------------------------------------------------------

--
-- Struktur-dump for tabellen `users`
--

CREATE TABLE `users` (
  `user_pk` char(32) NOT NULL,
  `user_username` varchar(20) NOT NULL,
  `user_email` varchar(50) NOT NULL,
  `user_password` varchar(255) NOT NULL,
  `user_activated_at` varchar(20) DEFAULT NULL,
  `user_verification_key` varchar(32) DEFAULT NULL,
  `user_deleted_at` varchar(20) DEFAULT NULL,
  `user_blocked_at` varchar(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Data dump for tabellen `users`
--

INSERT INTO `users` (`user_pk`, `user_username`, `user_email`, `user_password`, `user_activated_at`, `user_verification_key`, `user_deleted_at`, `user_blocked_at`) VALUES
('8813d4956ab74e7bb2b8ff6d43c60f29', 'jules', 'juljen2730@gmail.com', '123', NULL, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Struktur-dump for tabellen `user_roles`
--

CREATE TABLE `user_roles` (
  `user_fk` char(32) NOT NULL,
  `role_fk` varchar(32) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur-dump for tabellen `wikipedia`
--

CREATE TABLE `wikipedia` (
  `wiki_pk` char(32) NOT NULL,
  `user_fk` char(32) NOT NULL,
  `wiki_name` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur-dump for tabellen `wiki_blocks`
--

CREATE TABLE `wiki_blocks` (
  `block_pk` char(32) NOT NULL,
  `entry_fk` char(32) NOT NULL,
  `block_type` enum('text','image') NOT NULL,
  `block_content` text NOT NULL,
  `block_order` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur-dump for tabellen `wiki_categories`
--

CREATE TABLE `wiki_categories` (
  `category_pk` char(32) NOT NULL,
  `wiki_fk` char(32) NOT NULL,
  `category_name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur-dump for tabellen `wiki_entries`
--

CREATE TABLE `wiki_entries` (
  `entry_pk` char(32) NOT NULL,
  `category_fk` char(32) NOT NULL,
  `entry_name` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Stand-in-struktur for visning `wiki_overview`
-- (Se nedenfor for det aktuelle view)
--
CREATE TABLE `wiki_overview` (
`wiki_pk` char(32)
,`wiki_name` varchar(255)
,`category_pk` char(32)
,`category_name` varchar(50)
,`entry_pk` char(32)
,`entry_name` varchar(255)
);

--
-- Begrænsninger for dumpede tabeller
--

--
-- Indeks for tabel `characters`
--
ALTER TABLE `characters`
  ADD PRIMARY KEY (`character_pk`,`user_fk`),
  ADD UNIQUE KEY `user_fk` (`user_fk`,`character_name`);

--
-- Indeks for tabel `character_sheets`
--
ALTER TABLE `character_sheets`
  ADD PRIMARY KEY (`character_fk`);

--
-- Indeks for tabel `entry_context`
--
ALTER TABLE `entry_context`
  ADD UNIQUE KEY `source_entry_fk` (`source_entry_fk`,`target_entry_fk`),
  ADD KEY `entry_context_target_fk` (`target_entry_fk`);

--
-- Indeks for tabel `entry_details`
--
ALTER TABLE `entry_details`
  ADD PRIMARY KEY (`detail_pk`),
  ADD UNIQUE KEY `detail_pk` (`detail_pk`,`entry_fk`),
  ADD UNIQUE KEY `entry_detail_title` (`entry_fk`,`detail_title`);

--
-- Indeks for tabel `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`role_pk`,`role_name`);

--
-- Indeks for tabel `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`user_pk`),
  ADD UNIQUE KEY `user_username` (`user_username`),
  ADD UNIQUE KEY `user_email` (`user_email`);

--
-- Indeks for tabel `user_roles`
--
ALTER TABLE `user_roles`
  ADD PRIMARY KEY (`user_fk`,`role_fk`);

--
-- Indeks for tabel `wikipedia`
--
ALTER TABLE `wikipedia`
  ADD PRIMARY KEY (`wiki_pk`),
  ADD UNIQUE KEY `user_fk` (`user_fk`,`wiki_name`);

--
-- Indeks for tabel `wiki_blocks`
--
ALTER TABLE `wiki_blocks`
  ADD PRIMARY KEY (`block_pk`),
  ADD KEY `entry_fk` (`entry_fk`);

--
-- Indeks for tabel `wiki_categories`
--
ALTER TABLE `wiki_categories`
  ADD UNIQUE KEY `category_pk` (`category_pk`,`wiki_fk`),
  ADD KEY `category_name` (`category_name`),
  ADD KEY `wiki_fk` (`wiki_fk`);

--
-- Indeks for tabel `wiki_entries`
--
ALTER TABLE `wiki_entries`
  ADD PRIMARY KEY (`entry_pk`),
  ADD UNIQUE KEY `entry_pk` (`entry_pk`,`category_fk`),
  ADD KEY `category_fk` (`category_fk`);

-- --------------------------------------------------------

--
-- Struktur for visning `entry_full`
--
DROP TABLE IF EXISTS `entry_full`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`%` SQL SECURITY DEFINER VIEW `entry_full`  AS SELECT `e`.`entry_pk` AS `entry_pk`, `e`.`entry_name` AS `entry_name`, `e`.`category_fk` AS `category_fk`, (select json_arrayagg(json_object('detail_pk',`d`.`detail_pk`,'title',`d`.`detail_title`,'value',`d`.`detail_value`) order by `d`.`detail_title` ASC) from `entry_details` `d` where `d`.`entry_fk` = `e`.`entry_pk`) AS `details`, (select json_arrayagg(json_object('entry_pk',`t`.`entry_pk`,'entry_name',`t`.`entry_name`,'category_pk',`tc`.`category_pk`,'category_name',`tc`.`category_name`) order by `tc`.`category_name` ASC,`t`.`entry_name` ASC) from ((`entry_context` `c` join `wiki_entries` `t` on(`t`.`entry_pk` = `c`.`target_entry_fk`)) join `wiki_categories` `tc` on(`tc`.`category_pk` = `t`.`category_fk`)) where `c`.`source_entry_fk` = `e`.`entry_pk`) AS `context`, (select json_arrayagg(json_object('block_pk',`b`.`block_pk`,'type',`b`.`block_type`,'content',`b`.`block_content`,'order',`b`.`block_order`) order by `b`.`block_order` ASC) from `wiki_blocks` `b` where `b`.`entry_fk` = `e`.`entry_pk`) AS `blocks` FROM `wiki_entries` AS `e` ;

-- --------------------------------------------------------

--
-- Struktur for visning `wiki_overview`
--
DROP TABLE IF EXISTS `wiki_overview`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`%` SQL SECURITY DEFINER VIEW `wiki_overview`  AS SELECT `w`.`wiki_pk` AS `wiki_pk`, `w`.`wiki_name` AS `wiki_name`, `c`.`category_pk` AS `category_pk`, `c`.`category_name` AS `category_name`, `e`.`entry_pk` AS `entry_pk`, `e`.`entry_name` AS `entry_name` FROM ((`wikipedia` `w` left join `wiki_categories` `c` on(`c`.`wiki_fk` = `w`.`wiki_pk`)) left join `wiki_entries` `e` on(`e`.`category_fk` = `c`.`category_pk`)) ;

--
-- Begrænsninger for dumpede tabeller
--

--
-- Begrænsninger for tabel `character_sheets`
--
ALTER TABLE `character_sheets`
  ADD CONSTRAINT `character_sheets_ibfk_1` FOREIGN KEY (`character_fk`) REFERENCES `characters` (`character_pk`) ON DELETE CASCADE;

--
-- Begrænsninger for tabel `entry_context`
--
ALTER TABLE `entry_context`
  ADD CONSTRAINT `entry_context_ibfk_1` FOREIGN KEY (`source_entry_fk`) REFERENCES `wiki_entries` (`entry_pk`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `entry_context_target_fk` FOREIGN KEY (`target_entry_fk`) REFERENCES `wiki_entries` (`entry_pk`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Begrænsninger for tabel `entry_details`
--
ALTER TABLE `entry_details`
  ADD CONSTRAINT `entry_details_ibfk_1` FOREIGN KEY (`entry_fk`) REFERENCES `wiki_entries` (`entry_pk`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Begrænsninger for tabel `wikipedia`
--
ALTER TABLE `wikipedia`
  ADD CONSTRAINT `wikipedia_ibfk_1` FOREIGN KEY (`user_fk`) REFERENCES `users` (`user_pk`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Begrænsninger for tabel `wiki_blocks`
--
ALTER TABLE `wiki_blocks`
  ADD CONSTRAINT `wiki_blocks_ibfk_1` FOREIGN KEY (`entry_fk`) REFERENCES `wiki_entries` (`entry_pk`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Begrænsninger for tabel `wiki_categories`
--
ALTER TABLE `wiki_categories`
  ADD CONSTRAINT `wiki_categories_ibfk_1` FOREIGN KEY (`wiki_fk`) REFERENCES `wikipedia` (`wiki_pk`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Begrænsninger for tabel `wiki_entries`
--
ALTER TABLE `wiki_entries`
  ADD CONSTRAINT `wiki_entries_ibfk_1` FOREIGN KEY (`category_fk`) REFERENCES `wiki_categories` (`category_pk`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
