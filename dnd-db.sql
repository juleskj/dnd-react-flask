-- phpMyAdmin SQL Dump
-- version 5.2.2
-- https://www.phpmyadmin.net/
--
-- Vært: mariadb
-- Genereringstid: 15. 12 2026 kl. 14:16:18
-- Serverversion: 10.6.20-MariaDB-ubu2004
-- PHP-version: 8.2.27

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
-- Struktur-dump for tabellen `campaigns`
--

CREATE TABLE `campaigns` (
  `campaign_pk` char(32) NOT NULL,
  `campaign_name` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Data dump for tabellen `campaigns`
--

INSERT INTO `campaigns` (`campaign_pk`, `campaign_name`) VALUES
('317db66b75d24013878a979dc49dabb3', 'Monsters inc'),
('45b785a800944fffa751ca39536238de', 'League of Legends'),
('4ec42ddfe3b9485abdb5a5cc7e0ee7d9', 'cool campaign'),
('7e43980e95af41ecb6b7a1c681ae52e6', 'Hello World'),
('7fabb0929aa64972a73057cd8da1801e', 'World of Warcraft'),
('8f7fef7a11ed45b7b7caffb24fdbc7fd', 'awd'),
('afd5aaeaad6543bf8350e025d50d99df', 'World of Warcraft'),
('bbe5a7751ff74b36bda8b692ecfe0cb8', 'World of Warcraft'),
('ce375d91c2d34b17b34bb8e823252244', 'aw');

-- --------------------------------------------------------

--
-- Struktur-dump for tabellen `characters`
--

CREATE TABLE `characters` (
  `character_pk` char(32) NOT NULL,
  `user_fk` char(32) NOT NULL,
  `character_name` varchar(255) NOT NULL,
  `character_created_at` bigint(20) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Data dump for tabellen `characters`
--

INSERT INTO `characters` (`character_pk`, `user_fk`, `character_name`, `character_created_at`) VALUES
('0ce0e81f0359483dafcadc00c3cbc26b', '856645265f9248d6bbcc93abe33b80d6', 'Louis', 1797340457),
('160933025cb9438fb3c90a4bae8aad9f', '43128b21c3e841b7930b6d665684e99b', 'adsdhiwwdwwwww', 1797006464),
('247ab88301ac4c7e9886138d8ef63e5c', '43128b21c3e841b7930b6d665684e99b', 'namee', 1797003775),
('8b82d580878f446da91e979d8e8621f8', 'a66122a9f4904db69d5b0f8fa86a7c5d', 'new character', 1797018139),
('da26fa07b3bf4f5697bdc86f39e8b79d', '43128b21c3e841b7930b6d665684e99b', 'new', 1797017633);

-- --------------------------------------------------------

--
-- Struktur-dump for tabellen `character_in_campaign`
--

CREATE TABLE `character_in_campaign` (
  `character_fk` char(32) NOT NULL,
  `campaign_fk` char(32) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Data dump for tabellen `character_in_campaign`
--

INSERT INTO `character_in_campaign` (`character_fk`, `campaign_fk`) VALUES
('0ce0e81f0359483dafcadc00c3cbc26b', 'afd5aaeaad6543bf8350e025d50d99df'),
('160933025cb9438fb3c90a4bae8aad9f', '8f7fef7a11ed45b7b7caffb24fdbc7fd'),
('247ab88301ac4c7e9886138d8ef63e5c', 'ce375d91c2d34b17b34bb8e823252244'),
('8b82d580878f446da91e979d8e8621f8', '8f7fef7a11ed45b7b7caffb24fdbc7fd');

-- --------------------------------------------------------

--
-- Struktur-dump for tabellen `character_sheets`
--

CREATE TABLE `character_sheets` (
  `character_fk` char(32) NOT NULL,
  `sheet` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`sheet`)),
  `character_link` varchar(300) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Data dump for tabellen `character_sheets`
--

INSERT INTO `character_sheets` (`character_fk`, `sheet`, `character_link`) VALUES
('0ce0e81f0359483dafcadc00c3cbc26b', '{\"name\": \"Louis\", \"imageUrl\": \"\", \"level\": 1, \"inspiration\": false, \"info\": {\"class\": \"\", \"background\": \"\", \"playerName\": \"\", \"race\": \"\", \"alignment\": \"\", \"xp\": \"\"}, \"backstory\": \"\", \"alliesAndOrganizations\": \"\", \"features\": \"\", \"appearanceNotes\": \"\", \"treasure\": \"\", \"appearance\": {\"age\": \"\", \"height\": \"\", \"weight\": \"\", \"eyes\": \"\", \"skin\": \"\", \"hair\": \"\"}, \"scores\": {\"strength\": \"10\", \"dexterity\": \"10\", \"constitution\": \"10\", \"intelligence\": \"10\", \"wisdom\": \"10\", \"charisma\": \"10\"}, \"proficient\": {\"strength-saving-throw\": true, \"strength-athletics\": true}, \"combat\": {\"ac\": \"\", \"speed\": \"\", \"hpMax\": \"\", \"hpCurrent\": \"2\", \"hpTemp\": \"\", \"hitDice\": \"\"}, \"deathSaves\": {\"successes\": [false, false, false], \"failures\": [false, false, false]}, \"attacks\": [{\"id\": \"99c9a099-14bd-42ca-8999-2ab3d0f9156e\", \"name\": \"\", \"ability\": \"strength\", \"proficient\": true, \"damage\": \"\"}, {\"id\": \"db9c4344-5438-4120-8601-94a864700fa9\", \"name\": \"\", \"ability\": \"strength\", \"proficient\": true, \"damage\": \"\"}, {\"id\": \"28612f2f-88f7-43ad-8566-7353077c0a14\", \"name\": \"\", \"ability\": \"strength\", \"proficient\": true, \"damage\": \"\"}], \"attackNotes\": \"\", \"coins\": {\"cp\": \"\", \"sp\": \"\", \"ep\": \"\", \"gp\": \"\", \"pp\": \"\"}, \"equipment\": \"\", \"personality\": {\"traits\": \"\", \"ideals\": \"\", \"bonds\": \"\", \"flaws\": \"\"}, \"cantrips\": [{\"id\": \"0e1fb253-c51d-4fdf-b1b4-f5b4a2b9eb45\", \"name\": \"\"}, {\"id\": \"14af3709-5141-471a-8fcf-fe415335d89f\", \"name\": \"\"}, {\"id\": \"ffe94721-95fd-48b1-992e-987434b57de9\", \"name\": \"\"}], \"spellcasting\": {\"ability\": \"intelligence\", \"spells\": [{\"id\": \"48a7e970-0f02-4904-81db-5c8be3d45d24\", \"name\": \"\", \"level\": 1, \"prepared\": false, \"ability\": \"strength\", \"proficient\": true, \"damage\": \"\"}, {\"id\": \"9733fe58-7f6b-4cc1-8e9a-210c35199603\", \"name\": \"\", \"level\": 1, \"prepared\": false, \"ability\": \"strength\", \"proficient\": true, \"damage\": \"\"}]}}', NULL),
('160933025cb9438fb3c90a4bae8aad9f', '{\"name\": \"adsdhiwwdwwwww\", \"imageUrl\": \"f2004277575a4ca39a5555f1a8d8f1f1.jpg\", \"level\": 1, \"inspiration\": false, \"info\": {\"class\": \"\", \"background\": \"\", \"playerName\": \"jules 2\", \"race\": \"\", \"alignment\": \"\", \"xp\": \"\"}, \"backstory\": \"\", \"alliesAndOrganizations\": \"\", \"features\": \"\", \"appearanceNotes\": \"\", \"treasure\": \"\", \"appearance\": {\"age\": \"\", \"height\": \"\", \"weight\": \"\", \"eyes\": \"\", \"skin\": \"\", \"hair\": \"\"}, \"scores\": {\"strength\": \"10\", \"dexterity\": \"10\", \"constitution\": \"10\", \"intelligence\": \"20\", \"wisdom\": \"10\", \"charisma\": \"10\"}, \"proficient\": {\"dexterity-acrobatics\": false, \"dexterity-saving-throw\": true, \"dexterity-sleight-of-hand\": false, \"strength-athletics\": false, \"strength-saving-throw\": false}, \"combat\": {\"ac\": \"\", \"speed\": \"\", \"hpMax\": \"\", \"hpCurrent\": \"\", \"hpTemp\": \"\", \"hitDice\": \"\"}, \"deathSaves\": {\"successes\": [false, false, false], \"failures\": [false, false, false]}, \"attacks\": [{\"ability\": \"intelligence\", \"damage\": \"\", \"id\": \"92642e3a-8f80-4ba5-a792-9acd49808732\", \"name\": \"\", \"proficient\": false}, {\"ability\": \"strength\", \"damage\": \"\", \"id\": \"cf76199f-dec3-4b09-ba99-311de9cfb058\", \"name\": \"\", \"proficient\": false}, {\"ability\": \"strength\", \"damage\": \"\", \"id\": \"bf7cd3e5-3d9e-4bae-acff-d116c9e2c635\", \"name\": \"\", \"proficient\": false}], \"attackNotes\": \"\", \"coins\": {\"cp\": \"\", \"sp\": \"\", \"ep\": \"\", \"gp\": \"\", \"pp\": \"\"}, \"equipment\": \"\", \"personality\": {\"traits\": \"\", \"ideals\": \"\", \"bonds\": \"\", \"flaws\": \"\"}, \"cantrips\": [{\"id\": \"5caa4e01-6a33-4e61-b5a8-ff5429857506\", \"name\": \"\"}, {\"id\": \"6d8186ea-babf-43bb-9fb9-bf0ce149ef0e\", \"name\": \"\"}, {\"id\": \"acabdbdd-aa99-426d-a351-70b3e10e5db3\", \"name\": \"\"}], \"spellcasting\": {\"ability\": \"intelligence\", \"spells\": [{\"ability\": \"intelligence\", \"id\": \"1baec957-79c4-48a3-9a90-f44a4f743047\", \"level\": 1, \"name\": \"\", \"notes\": \"\", \"prepared\": false, \"proficient\": true}, {\"ability\": \"strength\", \"damage\": \"\", \"id\": \"dbfa4255-a0a8-481e-b1e9-dd02efc519bc\", \"level\": 1, \"name\": \"\", \"prepared\": false, \"proficient\": false}, {\"ability\": \"strength\", \"damage\": \"\", \"id\": \"836a3c1f-72b7-4416-bc28-9b103e7dfd76\", \"level\": 1, \"name\": \"\", \"prepared\": false, \"proficient\": true}]}}', 'https://www.dndbeyond.com/characters/168490453'),
('247ab88301ac4c7e9886138d8ef63e5c', '{\"name\": \"namee\", \"imageUrl\": \"ec059b5fc1a84319959488f771ab9088.jpg\", \"level\": 1, \"inspiration\": false, \"info\": {\"class\": \"\", \"background\": \"\", \"playerName\": \"\", \"race\": \"\", \"alignment\": \"\", \"xp\": \"\"}, \"backstory\": \"\", \"alliesAndOrganizations\": \"\", \"features\": \"\", \"appearanceNotes\": \"\", \"treasure\": \"\", \"appearance\": {\"age\": \"\", \"height\": \"\", \"weight\": \"\", \"eyes\": \"\", \"skin\": \"\", \"hair\": \"\"}, \"scores\": {\"strength\": \"10\", \"dexterity\": \"10\", \"constitution\": \"10\", \"intelligence\": \"10\", \"wisdom\": \"10\", \"charisma\": \"10\"}, \"proficient\": {}, \"combat\": {\"ac\": \"\", \"speed\": \"\", \"hpMax\": \"\", \"hpCurrent\": \"\", \"hpTemp\": \"\", \"hitDice\": \"\"}, \"deathSaves\": {\"successes\": [false, false, false], \"failures\": [false, false, false]}, \"attacks\": [{\"ability\": \"strength\", \"damage\": \"\", \"id\": \"34bcd64d-d445-477b-8b63-eb4cc95d99fc\", \"name\": \"\", \"proficient\": true}, {\"ability\": \"strength\", \"damage\": \"\", \"id\": \"f793a880-5e91-4d57-b2aa-9ca18135e117\", \"name\": \"\", \"proficient\": true}, {\"ability\": \"strength\", \"damage\": \"\", \"id\": \"fe1856e5-fd98-4427-8b63-2974e62fd9c3\", \"name\": \"\", \"proficient\": true}], \"attackNotes\": \"\", \"coins\": {\"cp\": \"\", \"sp\": \"\", \"ep\": \"\", \"gp\": \"\", \"pp\": \"\"}, \"equipment\": \"\", \"personality\": {\"traits\": \"\", \"ideals\": \"\", \"bonds\": \"\", \"flaws\": \"\"}, \"cantrips\": [{\"id\": \"b6b78a3d-56c5-4329-a6d4-4d12bfa4f841\", \"name\": \"\"}, {\"id\": \"9e130a60-6845-4232-b598-4a1e1448dead\", \"name\": \"\"}, {\"id\": \"e8484223-1be2-4118-83b1-2be259dee92e\", \"name\": \"\"}], \"spellcasting\": {\"ability\": \"intelligence\", \"spells\": [{\"id\": \"95f8e9a0-1c86-4733-9b5c-3430a2c3ff7d\", \"level\": 1, \"name\": \"\", \"notes\": \"\", \"prepared\": false}, {\"id\": \"6ed54c39-d06e-4319-ac3b-bc07df65d490\", \"level\": 1, \"name\": \"\", \"notes\": \"\", \"prepared\": false}]}}', NULL),
('8b82d580878f446da91e979d8e8621f8', '{\"name\": \"new character\", \"imageUrl\": \"2e75367ca46144da85cbccc58d6db966.jpg\", \"level\": 1, \"inspiration\": false, \"info\": {\"class\": \"\", \"background\": \"jules 2\", \"playerName\": \"\", \"race\": \"\", \"alignment\": \"Chaotic Good\", \"xp\": \"\"}, \"backstory\": \"\", \"alliesAndOrganizations\": \"\", \"features\": \"\", \"appearanceNotes\": \"\", \"treasure\": \"\", \"appearance\": {\"age\": \"\", \"height\": \"\", \"weight\": \"\", \"eyes\": \"\", \"skin\": \"\", \"hair\": \"\"}, \"scores\": {\"strength\": \"10\", \"dexterity\": \"10\", \"constitution\": \"10\", \"intelligence\": \"10\", \"wisdom\": \"10\", \"charisma\": \"10\"}, \"proficient\": {}, \"combat\": {\"ac\": \"\", \"speed\": \"\", \"hpMax\": \"\", \"hpCurrent\": \"\", \"hpTemp\": \"\", \"hitDice\": \"\"}, \"deathSaves\": {\"successes\": [false, false, false], \"failures\": [false, false, false]}, \"attacks\": [{\"ability\": \"strength\", \"damage\": \"\", \"id\": \"4c5323f1-92e6-4d51-9f2a-fcd18fbf2618\", \"name\": \"\", \"proficient\": true}, {\"ability\": \"strength\", \"damage\": \"\", \"id\": \"195c735c-86e8-4fc3-b9e8-447358543bc0\", \"name\": \"\", \"proficient\": true}, {\"ability\": \"strength\", \"damage\": \"\", \"id\": \"9ac5a850-6402-4116-9316-11fd1e1a047d\", \"name\": \"\", \"proficient\": true}], \"attackNotes\": \"\", \"coins\": {\"cp\": \"\", \"sp\": \"\", \"ep\": \"\", \"gp\": \"\", \"pp\": \"\"}, \"equipment\": \"\", \"personality\": {\"traits\": \"\", \"ideals\": \"\", \"bonds\": \"\", \"flaws\": \"\"}, \"cantrips\": [{\"id\": \"5fdcec5d-bef4-4ddc-9c1c-a9714445db6d\", \"name\": \"\"}, {\"id\": \"92968083-cc35-436a-85f9-06ef3c62f7ff\", \"name\": \"\"}, {\"id\": \"e18b756e-9e77-4bc6-86c4-b355e18faba3\", \"name\": \"\"}], \"spellcasting\": {\"ability\": \"intelligence\", \"spells\": [{\"ability\": \"strength\", \"id\": \"384cba48-2a24-440f-a3de-2977cc490dae\", \"level\": 1, \"name\": \"\", \"notes\": \"\", \"prepared\": false, \"proficient\": false}, {\"id\": \"68183c4b-c8cc-4094-bae9-530c3a990e3e\", \"level\": 1, \"name\": \"\", \"notes\": \"\", \"prepared\": false}]}}', 'https://www.dndbeyond.com/characters/168490453');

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

--
-- Data dump for tabellen `entry_details`
--

INSERT INTO `entry_details` (`detail_pk`, `entry_fk`, `detail_title`, `detail_value`) VALUES
('ac18ddf0d84d4714aa6d7c47737f7ceb', '41c8bbbb6df14975a33a73753ea66077', 'hAIR', 'BLUE'),
('d7ec6818c490417bbee49daf5445590e', '41c8bbbb6df14975a33a73753ea66077', '1984', 'REAL');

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
-- Struktur-dump for tabellen `participants_in_session`
--

CREATE TABLE `participants_in_session` (
  `session_fk` char(32) NOT NULL,
  `user_fk` char(32) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Data dump for tabellen `participants_in_session`
--

INSERT INTO `participants_in_session` (`session_fk`, `user_fk`) VALUES
('162fc32ad05543a1a03e5fc8f0c593aa', '43128b21c3e841b7930b6d665684e99b'),
('162fc32ad05543a1a03e5fc8f0c593aa', 'a66122a9f4904db69d5b0f8fa86a7c5d'),
('648b6666a2394e2f896c161b0a566450', '856645265f9248d6bbcc93abe33b80d6'),
('a5c62306e68a4741a634c7ac3d0ce518', '43128b21c3e841b7930b6d665684e99b');

-- --------------------------------------------------------

--
-- Struktur-dump for tabellen `player_notes`
--

CREATE TABLE `player_notes` (
  `player_note_pk` char(32) NOT NULL,
  `player_note_text` varchar(1000) NOT NULL,
  `user_fk` char(32) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Data dump for tabellen `player_notes`
--

INSERT INTO `player_notes` (`player_note_pk`, `player_note_text`, `user_fk`) VALUES
('dae72d4ad3ea43b6b733ec10ff5ba85a', 'omg epic!', '43128b21c3e841b7930b6d665684e99b'),
('e0e233740f10411c8dd9a4315fb970a6', 'helloo', '856645265f9248d6bbcc93abe33b80d6'),
('e95cee47194d4a938f1d3d1b1d1e9fca', 'sdf', '43128b21c3e841b7930b6d665684e99b');

-- --------------------------------------------------------

--
-- Struktur-dump for tabellen `player_notes_in_session`
--

CREATE TABLE `player_notes_in_session` (
  `session_fk` char(32) NOT NULL,
  `player_note_fk` char(32) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Data dump for tabellen `player_notes_in_session`
--

INSERT INTO `player_notes_in_session` (`session_fk`, `player_note_fk`) VALUES
('162fc32ad05543a1a03e5fc8f0c593aa', 'dae72d4ad3ea43b6b733ec10ff5ba85a'),
('a5c62306e68a4741a634c7ac3d0ce518', 'e95cee47194d4a938f1d3d1b1d1e9fca');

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
-- Struktur-dump for tabellen `sessions`
--

CREATE TABLE `sessions` (
  `session_pk` char(32) NOT NULL,
  `session_name` varchar(20) NOT NULL,
  `session_date` datetime NOT NULL,
  `session_description` varchar(10000) NOT NULL,
  `session_dm_notes` varchar(2000) DEFAULT NULL,
  `session_user_fk` varchar(32) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Data dump for tabellen `sessions`
--

INSERT INTO `sessions` (`session_pk`, `session_name`, `session_date`, `session_description`, `session_dm_notes`, `session_user_fk`) VALUES
('162fc32ad05543a1a03e5fc8f0c593aa', 'new session', '2026-12-14 09:02:00', 'miiiiw', NULL, '43128b21c3e841b7930b6d665684e99b'),
('23a68cd1a50c445c80f7d710943e02f1', 'Cozy introduction', '2026-12-09 19:31:26', 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.\nDuis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.\nLorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.\nDuis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.', NULL, ''),
('648b6666a2394e2f896c161b0a566450', 'Welcome session', '2026-12-16 14:15:00', 'For newcomers', NULL, '856645265f9248d6bbcc93abe33b80d6'),
('8bb167a2944a4e2d8dbdea2b281829ec', 'session 1', '2026-12-09 11:00:00', 'description', NULL, '6ff27fdae96a43e0bd077e3e58f10403'),
('a3a68cd1a50c445c80f7d710943e02f1', 'Welcome session', '2026-12-04 11:51:00', 'This session is intended for welcoming our new players. It will be a cozy one where everyone will be introduced to each other.', NULL, ''),
('a5c62306e68a4741a634c7ac3d0ce518', 'DND luna', '2026-12-25 16:35:00', 'fprnite', 'fortnite 2', '43128b21c3e841b7930b6d665684e99b'),
('dc4d9473c60443a3868cf13a05fe835e', 'First session', '2026-12-09 23:19:00', 'An introduction session', NULL, ''),
('ffcbf5972c5347b98af38c277d59bf6f', 'Christmas session', '2026-12-19 10:06:00', 'For all elfs and reindeers', NULL, '6ff27fdae96a43e0bd077e3e58f10403');

-- --------------------------------------------------------

--
-- Struktur-dump for tabellen `sessions_in_campaign`
--

CREATE TABLE `sessions_in_campaign` (
  `campaign_fk` char(32) NOT NULL,
  `session_fk` char(32) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Data dump for tabellen `sessions_in_campaign`
--

INSERT INTO `sessions_in_campaign` (`campaign_fk`, `session_fk`) VALUES
('317db66b75d24013878a979dc49dabb3', '8bb167a2944a4e2d8dbdea2b281829ec'),
('317db66b75d24013878a979dc49dabb3', 'dc4d9473c60443a3868cf13a05fe835e'),
('317db66b75d24013878a979dc49dabb3', 'ffcbf5972c5347b98af38c277d59bf6f'),
('4ec42ddfe3b9485abdb5a5cc7e0ee7d9', 'a5c62306e68a4741a634c7ac3d0ce518'),
('7fabb0929aa64972a73057cd8da1801e', 'a3a68cd1a50c445c80f7d710943e02f1'),
('8f7fef7a11ed45b7b7caffb24fdbc7fd', '162fc32ad05543a1a03e5fc8f0c593aa'),
('afd5aaeaad6543bf8350e025d50d99df', '648b6666a2394e2f896c161b0a566450');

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
('43128b21c3e841b7930b6d665684e99b', 'jules', 'juljen2730@gmail.com', 'scrypt:32768:8:1$uZQvGmnWcL5CTcex$353ea5e13a59c94330b483a8571aa10e9b0cc29dec8cf9475a2cf944f658158e0f2df68a6095cc8bd755ac9cbbd9886d9843fc379b96b371fba702ed53a9950e', '1796720872', '', '0', '0'),
('856645265f9248d6bbcc93abe33b80d6', 'katbang', 'katrinebangnielsen@live.dk', 'scrypt:32768:8:1$PE2uPGHFRPJUDPfw$200fbf3679d807fc6dfd0ac41cd8e63db94e666bfba10ca6cf8283247ad9eb84a40c8a911aa21b219787bdacd35a94a4076d12b523544973001777530923407e', '1796720872', '', '0', '0'),
('a66122a9f4904db69d5b0f8fa86a7c5d', 'jules123', 'jkj2730@live.dk', 'scrypt:32768:8:1$H1jtjYn7mPOWV26J$91d4c32d1b58defd2bb424e12c64a5b501c6995b091cdaee0ed0819d83598599d14309f0bed2c7535f6ffbf09ce52e749e21392a93fefb79907d099d59ebfd3e', '1796720872', '', '0', '0');

-- --------------------------------------------------------

--
-- Struktur-dump for tabellen `users_in_campaign`
--

CREATE TABLE `users_in_campaign` (
  `campaign_fk` char(32) NOT NULL,
  `user_fk` char(32) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Data dump for tabellen `users_in_campaign`
--

INSERT INTO `users_in_campaign` (`campaign_fk`, `user_fk`) VALUES
('317db66b75d24013878a979dc49dabb3', '6ff27fdae96a43e0bd077e3e58f10403'),
('45b785a800944fffa751ca39536238de', '6ff27fdae96a43e0bd077e3e58f10403'),
('4ec42ddfe3b9485abdb5a5cc7e0ee7d9', '43128b21c3e841b7930b6d665684e99b'),
('7e43980e95af41ecb6b7a1c681ae52e6', '16587f31889d4163be7cbe3b233332fb'),
('7fabb0929aa64972a73057cd8da1801e', '6ff27fdae96a43e0bd077e3e58f10403'),
('8f7fef7a11ed45b7b7caffb24fdbc7fd', '43128b21c3e841b7930b6d665684e99b'),
('8f7fef7a11ed45b7b7caffb24fdbc7fd', 'a66122a9f4904db69d5b0f8fa86a7c5d'),
('afd5aaeaad6543bf8350e025d50d99df', '856645265f9248d6bbcc93abe33b80d6'),
('bbe5a7751ff74b36bda8b692ecfe0cb8', '16587f31889d4163be7cbe3b233332fb'),
('ce375d91c2d34b17b34bb8e823252244', '43128b21c3e841b7930b6d665684e99b');

-- --------------------------------------------------------

--
-- Struktur-dump for tabellen `user_roles`
--

CREATE TABLE `user_roles` (
  `user_fk` char(32) NOT NULL,
  `role_fk` varchar(32) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Data dump for tabellen `user_roles`
--

INSERT INTO `user_roles` (`user_fk`, `role_fk`) VALUES
('43128b21c3e841b7930b6d665684e99b', '3'),
('856645265f9248d6bbcc93abe33b80d6', '3'),
('a66122a9f4904db69d5b0f8fa86a7c5d', '1');

-- --------------------------------------------------------

--
-- Struktur-dump for tabellen `wikipedia`
--

CREATE TABLE `wikipedia` (
  `wiki_pk` char(32) NOT NULL,
  `user_fk` char(32) NOT NULL,
  `wiki_name` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Data dump for tabellen `wikipedia`
--

INSERT INTO `wikipedia` (`wiki_pk`, `user_fk`, `wiki_name`) VALUES
('0b89158bb2594d8e8f992bc2c36442fd', '856645265f9248d6bbcc93abe33b80d6', 'Minecraft'),
('6aba6b04ca364f969d1cada39323acd0', '43128b21c3e841b7930b6d665684e99b', 'my world'),
('b1d5a8ce6269422a9ce6bdea06ab7f94', '43128b21c3e841b7930b6d665684e99b', 'Dwadw'),
('dfe6b82aebb64f67bce2601155fd889f', 'a66122a9f4904db69d5b0f8fa86a7c5d', 'kasdasd');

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

--
-- Data dump for tabellen `wiki_blocks`
--

INSERT INTO `wiki_blocks` (`block_pk`, `entry_fk`, `block_type`, `block_content`, `block_order`) VALUES
('02e83348209149eba702c3931e402599', '9faae8368bd6437e8d6ad048633be032', 'text', 'sefeeee', 1),
('1cd11ac0f9fc4b1cb9cc4b3e61ee8868', '9faae8368bd6437e8d6ad048633be032', 'text', 'wdwdssssssssssssssssssss', 0),
('345bc1d771764d49a96a887c9f195423', '56f9f1c5f31c4f43b3eb0bbc00770622', 'text', 'wdwd', 0),
('3c872cf091d34fcbbbd87047d6b3301f', '7c5d14ab75e643679f14de7eaed33e12', 'text', 'awdwdwwwwwwww', 1),
('5f00a02a9b604fbd8ddb87325235f529', '41c8bbbb6df14975a33a73753ea66077', 'text', 'asdasdasda', 0),
('7ca8c73b390e47a8b8347abb777697aa', '7c5d14ab75e643679f14de7eaed33e12', 'text', 'wwwww', 2),
('b413ae8798474305a6e605ea62d61895', '7c5d14ab75e643679f14de7eaed33e12', 'text', 'awdawd', 0),
('bf64cd889de64808b08bb60a514dccba', 'f9e026e23c12472c882e8376cc958022', 'text', 'awdawd', 0),
('cd45f13a658841b0a456156e1cd19f1a', '3143937c3fbc455880de1bc366480add', 'text', 'epic story', 0);

-- --------------------------------------------------------

--
-- Struktur-dump for tabellen `wiki_categories`
--

CREATE TABLE `wiki_categories` (
  `category_pk` char(32) NOT NULL,
  `wiki_fk` char(32) NOT NULL,
  `category_name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Data dump for tabellen `wiki_categories`
--

INSERT INTO `wiki_categories` (`category_pk`, `wiki_fk`, `category_name`) VALUES
('64d09eb6e39f4fbc8f7358b958f24320', '0b89158bb2594d8e8f992bc2c36442fd', 'goblin'),
('3efd162297d54711a9baaf94d4a721dd', '6aba6b04ca364f969d1cada39323acd0', 'cool cat'),
('fed4c28b98ff4ad4a05dc124182980e0', 'b1d5a8ce6269422a9ce6bdea06ab7f94', 'dfsef'),
('4c67b14c04d54d61b456bfc4d62ab104', 'b1d5a8ce6269422a9ce6bdea06ab7f94', 'w3r3r'),
('45bd23eeb67049d4b42d56b711f189b6', 'dfe6b82aebb64f67bce2601155fd889f', 'ASDASDA');

-- --------------------------------------------------------

--
-- Struktur-dump for tabellen `wiki_entries`
--

CREATE TABLE `wiki_entries` (
  `entry_pk` char(32) NOT NULL,
  `category_fk` char(32) NOT NULL,
  `entry_name` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Data dump for tabellen `wiki_entries`
--

INSERT INTO `wiki_entries` (`entry_pk`, `category_fk`, `entry_name`) VALUES
('3143937c3fbc455880de1bc366480add', '3efd162297d54711a9baaf94d4a721dd', 'cool title'),
('41c8bbbb6df14975a33a73753ea66077', '45bd23eeb67049d4b42d56b711f189b6', '12312312'),
('56f9f1c5f31c4f43b3eb0bbc00770622', '4c67b14c04d54d61b456bfc4d62ab104', 'wdwdw'),
('7c5d14ab75e643679f14de7eaed33e12', '4c67b14c04d54d61b456bfc4d62ab104', 'wwd'),
('9faae8368bd6437e8d6ad048633be032', 'fed4c28b98ff4ad4a05dc124182980e0', 'sefef'),
('f9e026e23c12472c882e8376cc958022', '4c67b14c04d54d61b456bfc4d62ab104', 'wdwd');

-- --------------------------------------------------------

--
-- Struktur-dump for tabellen `wiki_in_campaign`
--

CREATE TABLE `wiki_in_campaign` (
  `wiki_fk` char(32) NOT NULL,
  `campaign_fk` char(32) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Data dump for tabellen `wiki_in_campaign`
--

INSERT INTO `wiki_in_campaign` (`wiki_fk`, `campaign_fk`) VALUES
('b1d5a8ce6269422a9ce6bdea06ab7f94', 'ce375d91c2d34b17b34bb8e823252244'),
('b1d5a8ce6269422a9ce6bdea06ab7f94', '4ec42ddfe3b9485abdb5a5cc7e0ee7d9'),
('b1d5a8ce6269422a9ce6bdea06ab7f94', '8f7fef7a11ed45b7b7caffb24fdbc7fd'),
('0b89158bb2594d8e8f992bc2c36442fd', 'afd5aaeaad6543bf8350e025d50d99df');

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
-- Indeks for tabel `campaigns`
--
ALTER TABLE `campaigns`
  ADD PRIMARY KEY (`campaign_pk`),
  ADD UNIQUE KEY `campaign_pk` (`campaign_pk`);

--
-- Indeks for tabel `characters`
--
ALTER TABLE `characters`
  ADD PRIMARY KEY (`character_pk`,`user_fk`),
  ADD UNIQUE KEY `user_fk` (`user_fk`,`character_name`);

--
-- Indeks for tabel `character_in_campaign`
--
ALTER TABLE `character_in_campaign`
  ADD PRIMARY KEY (`character_fk`,`campaign_fk`),
  ADD KEY `campaign_fk` (`campaign_fk`);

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
-- Indeks for tabel `participants_in_session`
--
ALTER TABLE `participants_in_session`
  ADD PRIMARY KEY (`session_fk`,`user_fk`),
  ADD KEY `user_fk` (`user_fk`);

--
-- Indeks for tabel `player_notes`
--
ALTER TABLE `player_notes`
  ADD PRIMARY KEY (`player_note_pk`),
  ADD UNIQUE KEY `player_note_pk` (`player_note_pk`),
  ADD KEY `user_fk` (`user_fk`);

--
-- Indeks for tabel `player_notes_in_session`
--
ALTER TABLE `player_notes_in_session`
  ADD PRIMARY KEY (`session_fk`,`player_note_fk`),
  ADD KEY `player_note_fk` (`player_note_fk`);

--
-- Indeks for tabel `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`role_pk`,`role_name`);

--
-- Indeks for tabel `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`session_pk`),
  ADD UNIQUE KEY `session_pk` (`session_pk`);

--
-- Indeks for tabel `sessions_in_campaign`
--
ALTER TABLE `sessions_in_campaign`
  ADD PRIMARY KEY (`campaign_fk`,`session_fk`),
  ADD KEY `session_fk` (`session_fk`);

--
-- Indeks for tabel `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`user_pk`),
  ADD UNIQUE KEY `user_username` (`user_username`),
  ADD UNIQUE KEY `user_email` (`user_email`);

--
-- Indeks for tabel `users_in_campaign`
--
ALTER TABLE `users_in_campaign`
  ADD PRIMARY KEY (`campaign_fk`,`user_fk`);

--
-- Indeks for tabel `user_roles`
--
ALTER TABLE `user_roles`
  ADD PRIMARY KEY (`user_fk`,`role_fk`);

--
-- Indeks for tabel `wikipedia`
--
ALTER TABLE `wikipedia`
  ADD UNIQUE KEY `user_fk` (`user_fk`,`wiki_name`),
  ADD UNIQUE KEY `wiki_pk` (`wiki_pk`,`user_fk`);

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
  ADD PRIMARY KEY (`category_pk`),
  ADD UNIQUE KEY `wiki_fk` (`wiki_fk`,`category_name`);

--
-- Indeks for tabel `wiki_entries`
--
ALTER TABLE `wiki_entries`
  ADD PRIMARY KEY (`entry_pk`),
  ADD UNIQUE KEY `entry_pk` (`entry_pk`,`category_fk`),
  ADD UNIQUE KEY `entry_pk_2` (`entry_pk`,`entry_name`),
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
-- Begrænsninger for tabel `character_in_campaign`
--
ALTER TABLE `character_in_campaign`
  ADD CONSTRAINT `character_in_campaign_ibfk_1` FOREIGN KEY (`character_fk`) REFERENCES `characters` (`character_pk`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `character_in_campaign_ibfk_2` FOREIGN KEY (`campaign_fk`) REFERENCES `campaigns` (`campaign_pk`) ON DELETE CASCADE ON UPDATE CASCADE;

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
-- Begrænsninger for tabel `participants_in_session`
--
ALTER TABLE `participants_in_session`
  ADD CONSTRAINT `participants_in_session_ibfk_1` FOREIGN KEY (`session_fk`) REFERENCES `sessions` (`session_pk`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `participants_in_session_ibfk_2` FOREIGN KEY (`user_fk`) REFERENCES `users` (`user_pk`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Begrænsninger for tabel `player_notes`
--
ALTER TABLE `player_notes`
  ADD CONSTRAINT `player_notes_ibfk_1` FOREIGN KEY (`user_fk`) REFERENCES `users` (`user_pk`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Begrænsninger for tabel `player_notes_in_session`
--
ALTER TABLE `player_notes_in_session`
  ADD CONSTRAINT `player_notes_in_session_ibfk_1` FOREIGN KEY (`player_note_fk`) REFERENCES `player_notes` (`player_note_pk`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `player_notes_in_session_ibfk_2` FOREIGN KEY (`session_fk`) REFERENCES `sessions` (`session_pk`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Begrænsninger for tabel `sessions_in_campaign`
--
ALTER TABLE `sessions_in_campaign`
  ADD CONSTRAINT `sessions_in_campaign_ibfk_1` FOREIGN KEY (`campaign_fk`) REFERENCES `campaigns` (`campaign_pk`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `sessions_in_campaign_ibfk_2` FOREIGN KEY (`session_fk`) REFERENCES `sessions` (`session_pk`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Begrænsninger for tabel `users_in_campaign`
--
ALTER TABLE `users_in_campaign`
  ADD CONSTRAINT `users_in_campaign_ibfk_1` FOREIGN KEY (`campaign_fk`) REFERENCES `campaigns` (`campaign_pk`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Begrænsninger for tabel `user_roles`
--
ALTER TABLE `user_roles`
  ADD CONSTRAINT `user_roles_ibfk_1` FOREIGN KEY (`user_fk`) REFERENCES `users` (`user_pk`) ON DELETE CASCADE ON UPDATE CASCADE;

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
