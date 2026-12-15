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
CREATE TABLE `engagementthreshold` (
  `EngagementThresholdID` varchar(30) NOT NULL,
  `GroupID` int(30) NOT NULL,
  `SupervisorID` int(30) NOT NULL,
  `GithubCommits` int(30) NOT NULL,
  `TrelloCards` int(30) NOT NULL,
  `Logins` int(30) NOT NULL,
  `StartDate` date NOT NULL,
  `EndDate` date NOT NULL,
  PRIMARY KEY (`EngagementThresholdID`)

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

ALTER TABLE engagementthreshold
ADD CONSTRAINT fk_threshold_group
FOREIGN KEY (GroupID) REFERENCES `projectgroups`(GroupID);


ALTER TABLE report
ADD CONSTRAINT fk_report_supervisor
FOREIGN KEY (SupervisorID) REFERENCES `users`(UserID);

ALTER TABLE report
ADD CONSTRAINT fk_report_student
FOREIGN KEY (StudentID) REFERENCES `users`(UserID);

ALTER TABLE report
ADD CONSTRAINT fk_report_group
FOREIGN KEY (GroupID) REFERENCES `projectgroups`(GroupID);

ALTER TABLE notification
ADD CONSTRAINT fk_notification_reciever
FOREIGN KEY (RecieverID) REFERENCES `users`(UserID);

ALTER TABLE notification
ADD CONSTRAINT fk_notification_report
FOREIGN KEY (ReportID) REFERENCES `report`(ReportID);
ALTER TABLE engagementthreshold
ADD CONSTRAINT unique_threhsold UNIQUE(GroupID)