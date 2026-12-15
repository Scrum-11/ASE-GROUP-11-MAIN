-- EngageTrack Database Script
-- Team 11 - Project Management
-- Tables: projects, projectmaterials, projectgroups, groupmembers, grouplinks
-- Compatible with MariaDB 10.4.32

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;


--
-- Table structure for table `projects`
--

CREATE TABLE `projects` (
  `ProjectID` int(11) NOT NULL,
  `Title` varchar(255) NOT NULL,
  `Description` text DEFAULT NULL,
  `ModuleLeaderID` int(11) NOT NULL,
  `CreatedAt` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


--
-- Table structure for table `projectmaterials`
--

CREATE TABLE `projectmaterials` (
  `ProjectMaterialID` int(11) NOT NULL,
  `ProjectID` int(11) NOT NULL,
  `FileName` varchar(255) NOT NULL,
  `FileType` enum('pdf','docx') NOT NULL,
  `FileSizeBytes` int(11) NOT NULL,
  `FilePath` varchar(500) NOT NULL,
  `UploadedAt` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


--
-- Table structure for table `projectgroups`
--

CREATE TABLE `projectgroups` (
  `GroupID` int(11) NOT NULL,
  `ProjectID` int(11) NOT NULL,
  `GroupName` varchar(100) NOT NULL,
  `SupervisorID` int(11) DEFAULT NULL,
  `IsActive` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


--
-- Table structure for table `groupmembers`
--

CREATE TABLE `groupmembers` (
  `GroupMemberID` int(11) NOT NULL,
  `GroupID` int(11) NOT NULL,
  `ProjectID` int(11) NOT NULL,
  `UserID` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


--
-- Table structure for table `grouplinks`
--

CREATE TABLE `grouplinks` (
  `LinkID` int(11) NOT NULL,
  `GroupID` int(11) NOT NULL,
  `Platform` enum('GitHub','Trello') NOT NULL,
  `URL` varchar(500) NOT NULL,
  `UpdatedAt` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


--
-- Indexes for table `projects`
--

ALTER TABLE `projects`
  ADD PRIMARY KEY (`ProjectID`),
  ADD KEY `ModuleLeaderID` (`ModuleLeaderID`);


--
-- Indexes for table `projectmaterials`
--

ALTER TABLE `projectmaterials`
  ADD PRIMARY KEY (`ProjectMaterialID`),
  ADD KEY `ProjectID` (`ProjectID`);


--
-- Indexes for table `projectgroups`
--

ALTER TABLE `projectgroups`
  ADD PRIMARY KEY (`GroupID`),
  ADD UNIQUE KEY `GroupID_ProjectID` (`GroupID`, `ProjectID`),
  ADD UNIQUE KEY `ProjectID_GroupName` (`ProjectID`, `GroupName`),
  ADD KEY `SupervisorID` (`SupervisorID`);


--
-- Indexes for table `groupmembers`
--

ALTER TABLE `groupmembers`
  ADD PRIMARY KEY (`GroupMemberID`),
  ADD UNIQUE KEY `ProjectID_UserID` (`ProjectID`, `UserID`),
  ADD KEY `GroupID_ProjectID` (`GroupID`, `ProjectID`),
  ADD KEY `UserID` (`UserID`);


--
-- Indexes for table `grouplinks`
--

ALTER TABLE `grouplinks`
  ADD PRIMARY KEY (`LinkID`),
  ADD UNIQUE KEY `GroupID_Platform` (`GroupID`, `Platform`);


--
-- AUTO_INCREMENT for table `projects`
--

ALTER TABLE `projects`
  MODIFY `ProjectID` int(11) NOT NULL AUTO_INCREMENT;


--
-- AUTO_INCREMENT for table `projectmaterials`
--

ALTER TABLE `projectmaterials`
  MODIFY `ProjectMaterialID` int(11) NOT NULL AUTO_INCREMENT;


--
-- AUTO_INCREMENT for table `projectgroups`
--

ALTER TABLE `projectgroups`
  MODIFY `GroupID` int(11) NOT NULL AUTO_INCREMENT;


--
-- AUTO_INCREMENT for table `groupmembers`
--

ALTER TABLE `groupmembers`
  MODIFY `GroupMemberID` int(11) NOT NULL AUTO_INCREMENT;


--
-- AUTO_INCREMENT for table `grouplinks`
--

ALTER TABLE `grouplinks`
  MODIFY `LinkID` int(11) NOT NULL AUTO_INCREMENT;


--
-- Constraints for table `projects`
--

ALTER TABLE `projects`
  ADD CONSTRAINT `projects_ibfk_1`
  FOREIGN KEY (`ModuleLeaderID`) REFERENCES `users` (`UserID`);


--
-- Constraints for table `projectmaterials`
--

ALTER TABLE `projectmaterials`
  ADD CONSTRAINT `projectmaterials_ibfk_1`
  FOREIGN KEY (`ProjectID`) REFERENCES `projects` (`ProjectID`) ON DELETE CASCADE;


--
-- Constraints for table `projectgroups`
--

ALTER TABLE `projectgroups`
  ADD CONSTRAINT `projectgroups_ibfk_1`
  FOREIGN KEY (`ProjectID`) REFERENCES `projects` (`ProjectID`),
  ADD CONSTRAINT `projectgroups_ibfk_2`
  FOREIGN KEY (`SupervisorID`) REFERENCES `users` (`UserID`) ON DELETE SET NULL;


--
-- Constraints for table `groupmembers`
--

ALTER TABLE `groupmembers`
  ADD CONSTRAINT `groupmembers_ibfk_1`
  FOREIGN KEY (`GroupID`, `ProjectID`) REFERENCES `projectgroups` (`GroupID`, `ProjectID`) ON DELETE CASCADE,
  ADD CONSTRAINT `groupmembers_ibfk_2`
  FOREIGN KEY (`UserID`) REFERENCES `users` (`UserID`) ON DELETE CASCADE;


--
-- Constraints for table `grouplinks`
--

ALTER TABLE `grouplinks`
  ADD CONSTRAINT `grouplinks_ibfk_1`
  FOREIGN KEY (`GroupID`) REFERENCES `projectgroups` (`GroupID`) ON DELETE CASCADE;


--
-- Test data for table `users`
-- Local test accounts only. Password for all of them: EngageTest2026!
--

INSERT IGNORE INTO `users` (`FirstName`, `LastName`, `Email`, `PasswordHash`, `RoleID`, `TwoFactorEnabled`, `TwoFactorContact`) VALUES
('Sarah', 'Jenkins', 's.jenkins@engagetrack.ac.uk', '$2b$10$lNSUE.OHOP8jfrqqgJTZ.OVajG4LDxejdml8vm256/iNLwgIl465W', 3, 0, NULL),
('David', 'Patel', 'd.patel@engagetrack.ac.uk', '$2b$10$lNSUE.OHOP8jfrqqgJTZ.OVajG4LDxejdml8vm256/iNLwgIl465W', 2, 0, NULL),
('Claire', 'Evans', 'c.evans@engagetrack.ac.uk', '$2b$10$lNSUE.OHOP8jfrqqgJTZ.OVajG4LDxejdml8vm256/iNLwgIl465W', 2, 0, NULL),
('Liam', 'Carter', 'l.carter@engagetrack.ac.uk', '$2b$10$lNSUE.OHOP8jfrqqgJTZ.OVajG4LDxejdml8vm256/iNLwgIl465W', 1, 0, NULL),
('Priya', 'Shah', 'p.shah@engagetrack.ac.uk', '$2b$10$lNSUE.OHOP8jfrqqgJTZ.OVajG4LDxejdml8vm256/iNLwgIl465W', 1, 0, NULL),
('Noah', 'Bennett', 'n.bennett@engagetrack.ac.uk', '$2b$10$lNSUE.OHOP8jfrqqgJTZ.OVajG4LDxejdml8vm256/iNLwgIl465W', 1, 0, NULL),
('Chloe', 'Wright', 'c.wright@engagetrack.ac.uk', '$2b$10$lNSUE.OHOP8jfrqqgJTZ.OVajG4LDxejdml8vm256/iNLwgIl465W', 1, 0, NULL);


COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;