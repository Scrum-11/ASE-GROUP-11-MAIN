CREATE TABLE `report` (
  `ReportID` varchar(30) COLLATE utf8mb4_general_ci NOT NULL,
  `SupervisorID` int NOT NULL,
  `StudentID` int NOT NULL,
  `GithubCommits` int NOT NULL,
  `LogIns` int NOT NULL,
  `TrelloActivity` int NOT NULL,
  `GeneratedDate` date NOT NULL,
  `DateStart` date NOT NULL,
  `DateEnd` date NOT NULL,
  `GroupID` int NOT NULL,
  PRIMARY KEY (`ReportID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
