-- MySQL dump 10.13  Distrib 8.4.13, for Linux (aarch64)
--
-- Host: localhost    Database: engagetrack
-- ------------------------------------------------------
-- Server version	8.4.13

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `loginhistory`
--

DROP TABLE IF EXISTS `loginhistory`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `loginhistory` (
  `LoginHistoryID` int NOT NULL AUTO_INCREMENT,
  `UserID` int NOT NULL,
  `LoginTime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`LoginHistoryID`),
  KEY `UserID` (`UserID`),
  CONSTRAINT `loginhistory_ibfk_1` FOREIGN KEY (`UserID`) REFERENCES `users` (`UserID`)
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `loginhistory`
--

LOCK TABLES `loginhistory` WRITE;
/*!40000 ALTER TABLE `loginhistory` DISABLE KEYS */;
INSERT INTO `loginhistory` VALUES (1,2,'2026-11-25 14:55:42'),(2,2,'2026-11-25 15:00:11'),(3,2,'2026-11-25 15:01:05'),(4,2,'2026-11-25 15:03:09'),(5,2,'2026-11-25 15:03:10'),(6,2,'2026-11-25 15:03:59'),(7,2,'2026-11-25 15:19:30'),(8,3,'2026-12-09 15:42:21'),(9,3,'2026-12-09 15:43:40'),(10,3,'2026-12-09 15:45:53'),(11,3,'2026-12-09 15:47:15'),(12,3,'2026-12-09 16:05:00'),(13,4,'2026-12-09 16:13:27'),(14,3,'2026-12-09 16:14:30'),(15,4,'2026-12-09 16:14:43'),(16,4,'2026-12-09 16:43:04'),(17,4,'2026-12-09 16:43:41'),(18,3,'2026-12-09 17:40:34'),(19,3,'2026-12-09 18:29:15'),(20,4,'2026-12-09 18:32:36'),(21,4,'2026-12-09 18:35:53'),(22,4,'2026-12-09 18:44:04'),(23,4,'2026-12-10 14:03:18'),(24,5,'2026-12-10 14:12:16');
/*!40000 ALTER TABLE `loginhistory` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `permissions`
--

DROP TABLE IF EXISTS `permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `permissions` (
  `PermissionID` int NOT NULL AUTO_INCREMENT,
  `PermissionName` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  PRIMARY KEY (`PermissionID`),
  UNIQUE KEY `PermissionName` (`PermissionName`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `permissions`
--

LOCK TABLES `permissions` WRITE;
/*!40000 ALTER TABLE `permissions` DISABLE KEYS */;
INSERT INTO `permissions` VALUES (4,'Manage Permissions'),(3,'Manage Roles'),(6,'Manage Teams'),(2,'Manage Users'),(1,'View Dashboard'),(7,'View Engagement'),(8,'View Own Group'),(5,'View Reports');
/*!40000 ALTER TABLE `permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `role_permissions`
--

DROP TABLE IF EXISTS `role_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `role_permissions` (
  `RoleID` int NOT NULL,
  `PermissionID` int NOT NULL,
  PRIMARY KEY (`RoleID`,`PermissionID`),
  KEY `PermissionID` (`PermissionID`),
  CONSTRAINT `role_permissions_ibfk_1` FOREIGN KEY (`RoleID`) REFERENCES `roles` (`RoleID`),
  CONSTRAINT `role_permissions_ibfk_2` FOREIGN KEY (`PermissionID`) REFERENCES `permissions` (`PermissionID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `role_permissions`
--

LOCK TABLES `role_permissions` WRITE;
/*!40000 ALTER TABLE `role_permissions` DISABLE KEYS */;
INSERT INTO `role_permissions` VALUES (1,1),(2,1),(3,1),(4,1),(4,2),(4,3),(4,4),(2,5),(3,5),(4,5),(2,6),(3,6),(4,6),(2,7),(3,7),(4,7),(1,8);
/*!40000 ALTER TABLE `role_permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `RoleID` int NOT NULL AUTO_INCREMENT,
  `RoleName` varchar(50) COLLATE utf8mb4_general_ci NOT NULL,
  `Description` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  PRIMARY KEY (`RoleID`),
  UNIQUE KEY `RoleName` (`RoleName`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (1,'Student','Student account'),(2,'Lecturer','Lecturer account'),(3,'Module Leader','Module Leader account'),(4,'Administrator','System Administrator');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `SessionID` int NOT NULL AUTO_INCREMENT,
  `UserID` int NOT NULL,
  `TokenHash` char(64) COLLATE utf8mb4_general_ci NOT NULL,
  `CreatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ExpiresAt` datetime NOT NULL,
  PRIMARY KEY (`SessionID`),
  UNIQUE KEY `TokenHash` (`TokenHash`),
  KEY `UserID` (`UserID`),
  CONSTRAINT `sessions_ibfk_1` FOREIGN KEY (`UserID`) REFERENCES `users` (`UserID`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
INSERT INTO `sessions` VALUES (1,2,'7d38fd977b28f7e28ff4ff5db11ba08e0f7c0330a76aef62a04612fa3927b8f7','2026-11-25 15:03:59','2026-11-26 15:03:59'),(2,2,'e11d34b18525ea863a2bb960a171981f0352d2c218a00f9f9d77ed87be67c22b','2026-11-25 15:19:30','2026-11-26 15:19:30'),(3,3,'c9360c36c6e52fec11e0013deac10f1c3e273edaf64041ddcb2ce62e5d97950e','2026-12-09 15:46:42','2026-12-10 15:46:42'),(4,3,'e433a637c64cdf4f71afda95e9c803acc6d0fc920367ece8cb408ef242343988','2026-12-09 15:47:42','2026-12-10 15:47:42'),(5,3,'c3207baf0748ad6546129d911b5c208a79a32b8dfd79a2ca648da4947a5040a8','2026-12-09 16:05:13','2026-12-10 16:05:13'),(6,4,'8d1405fac07091cae77a7dbcd248ac123714ffbdf9607389d59841405daa5064','2026-12-09 16:13:27','2026-12-10 16:13:27'),(7,4,'b9be5a15d9246ee21cebf6d2e047c3ca2a5e04263dc5d34591ff5b2b69e28a23','2026-12-09 16:14:43','2026-12-10 16:14:43'),(8,4,'972b6665c26fe7daeb20738b1a9e5bd74a000ca860c285ae73b8d25a1e5f5458','2026-12-09 16:43:04','2026-12-10 16:43:04'),(9,4,'836d2eb3339c9937b585546cf87f27eee2188d5c91edb694642e4ea2d977f959','2026-12-09 16:43:41','2026-12-10 16:43:41'),(10,3,'0b8b288b941b184969e42902a1dbd1a562ac27971b9f5021c719533b047c6bf8','2026-12-09 17:40:47','2026-12-10 17:40:47'),(11,3,'843223058407df513f993fed131574c48f3de5158663aa305f085c21c3554723','2026-12-09 18:29:24','2026-12-10 18:29:24'),(12,4,'6810e57710225063ca9136c597646ee19b5896be07fb9dd7f5783dce851a806e','2026-12-09 18:32:36','2026-12-10 18:32:36'),(13,4,'fe4ecb5b6c0057892c93fc273e3bf4c53caf258aa4b6a13d7b95d4ae89cd2a90','2026-12-09 18:35:53','2026-12-10 18:35:53'),(14,4,'9eba0204165b0b2e5d21c5c012874a67cf7f800f0361729efc1ded66b6eb2c7a','2026-12-09 18:44:04','2026-12-10 18:44:04'),(15,4,'8364a66b62a4e3161b097f791871735e7cf5d8c4c1ad489e7e42e1e5021e035e','2026-12-10 14:03:18','2026-12-11 14:03:18'),(16,5,'85ea3dd4da239c8a1fb57338ff9736667cd7ba9ec6dc1bf6bcba6dba201716a9','2026-12-10 14:12:16','2026-12-11 14:12:16');
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `twofactorcodes`
--

DROP TABLE IF EXISTS `twofactorcodes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `twofactorcodes` (
  `UserID` int NOT NULL,
  `CodeHash` char(64) NOT NULL,
  `ExpiresAt` datetime NOT NULL,
  `Attempts` int NOT NULL DEFAULT '0',
  `CreatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `ChallengeTokenHash` char(64) DEFAULT NULL,
  PRIMARY KEY (`UserID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `twofactorcodes`
--

LOCK TABLES `twofactorcodes` WRITE;
/*!40000 ALTER TABLE `twofactorcodes` DISABLE KEYS */;
/*!40000 ALTER TABLE `twofactorcodes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `UserID` int NOT NULL AUTO_INCREMENT,
  `FirstName` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `LastName` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `Email` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `PasswordHash` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `RoleID` int NOT NULL,
  `TwoFactorEnabled` tinyint(1) DEFAULT '0',
  `TwoFactorContact` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  PRIMARY KEY (`UserID`),
  UNIQUE KEY `Email` (`Email`),
  KEY `RoleID` (`RoleID`),
  CONSTRAINT `users_ibfk_1` FOREIGN KEY (`RoleID`) REFERENCES `roles` (`RoleID`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Mario','Ghiulea','mario123@gmail.com','$2b$10$THiHzY5iTDRIFeJkQ1f/s.tRquyU4fl2iicPVoYzD.EJvgywyuf1.',1,1,NULL),(2,'Jake','Andrews','jake123@gmail.com','$2b$10$0GQj7j/pYyLU.nZKmcC21OHpdHZHoTloeKSSe2en1H7Bh6dj1tgBK',1,1,NULL),(3,'Val','Right','supdag1@gmail.com','$2b$10$4DY8j2Qa/mPSKZwwETrZveP2YBmBBN6Le9dXGyB0DMePSyuNvJi62',1,1,NULL),(4,'mikey','dodson','mikey@gmail.com','$2b$10$2U5kKo4ZkQZ/BgXwHOIKLuoMXL5hJxI/mE6G1fS6hjIaccewxVIkS',4,0,NULL),(5,'Admin','Account','admin@engagetrack.com','$2b$10$ooORtD/ymkbYfQxIu/gHEeN4RpWQuejP8nS0mQxS7T4oWb06VzfOm',4,0,NULL);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-10 14:14:05

--
-- S5 Activity Collection / S6 Engagement Dashboard
-- Owner: Wais Muradi
--
-- Daily activity per student. The unique key means a repeated collection
-- updates the existing row instead of creating a duplicate, which the
-- collector relies on through ON DUPLICATE KEY UPDATE.
--

CREATE TABLE IF NOT EXISTS `dailyactivity` (
  `DailyActivityID` int NOT NULL AUTO_INCREMENT,
  `StudentID` int NOT NULL,
  `GroupID` int NOT NULL,
  `ActivityDate` date NOT NULL,
  `CommitCount` int NOT NULL DEFAULT 0,
  `LoggedIn` tinyint(1) NOT NULL DEFAULT 0,
  `Source` varchar(50) NOT NULL DEFAULT 'github',
  `CollectedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`DailyActivityID`),
  UNIQUE KEY `uniq_student_group_date` (`StudentID`,`GroupID`,`ActivityDate`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- One row per collection attempt, so a failed run is visible rather than silent.
--

CREATE TABLE IF NOT EXISTS `collectionrun` (
  `CollectionRunID` int NOT NULL AUTO_INCREMENT,
  `GroupID` int NOT NULL,
  `StartedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `FinishedAt` timestamp NULL DEFAULT NULL,
  `Status` varchar(20) NOT NULL,
  `CommitsSaved` int NOT NULL DEFAULT 0,
  `ErrorMessage` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`CollectionRunID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
-- MySQL dump 10.13  Distrib 8.0.45, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: engagetrack
-- ------------------------------------------------------
-- Server version	8.4.13

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `admin`
--

DROP TABLE IF EXISTS `admin`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin` (
  `UserID` int NOT NULL DEFAULT '0',
  `FirstName` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `LastName` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `Email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `PasswordHash` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `RoleID` int NOT NULL,
  `TwoFactorEnabled` tinyint(1) DEFAULT '0',
  `TwoFactorContact` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admin`
--

LOCK TABLES `admin` WRITE;
/*!40000 ALTER TABLE `admin` DISABLE KEYS */;
INSERT INTO `admin` VALUES (14,'Admin','Account','admin@engagetrack.com','$2b$10$G0ZNe6vAtGrDMTNh3De6/u3BJJrwo2IztlFxJDQCCygMW3HuJBNJq',4,0,NULL);
/*!40000 ALTER TABLE `admin` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-15 12:34:36
