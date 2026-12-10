CREATE TABLE `notification` (
  `NotificationID` int NOT NULL AUTO_INCREMENT,
  `RecieverID` int NOT NULL,
  `ReportID` varchar(30) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Title` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `Content` text COLLATE utf8mb4_general_ci NOT NULL,
  `Status` varchar(30) COLLATE utf8mb4_general_ci NOT NULL,
  `GeneratedDate` date NOT NULL,
  PRIMARY KEY (`NotificationID`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
