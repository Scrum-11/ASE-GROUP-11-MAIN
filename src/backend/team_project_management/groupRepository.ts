import pool from "../database";
import { RowDataPacket, ResultSetHeader } from "mysql2";

export interface GroupRow extends RowDataPacket {
    GroupID: number;
    ProjectID: number;
    GroupName: string;
    SupervisorID: number | null;
}

export interface LinkRow extends RowDataPacket {
    LinkID: number;
    GroupID: number;
    Platform: "GitHub" | "Trello";
    URL: string;
    UpdatedAt: Date;
}

export interface UserSummaryRow extends RowDataPacket {
    UserID: number;
    FirstName: string;
    LastName: string;
}

export interface StudentGroupRow extends RowDataPacket {
    GroupID: number;
    GroupName: string;
    ProjectID: number;
    Title: string;
    FirstName: string | null;
    LastName: string | null;
}

interface SupervisorRow extends RowDataPacket {
    SupervisorID: number | null;
}

interface RoleRow extends RowDataPacket {
    RoleID: number;
}

interface MemberRow extends RowDataPacket {
    UserID: number;
}

interface GroupIdRow extends RowDataPacket {
    GroupID: number;
}

interface CountRow extends RowDataPacket {
    memberCount: number;
}

export async function getGroupSupervisorIDFromGroupID(groupId: number): Promise<number | null> {
    const [rows] = await pool.execute<SupervisorRow[]>(
        "SELECT SupervisorID FROM projectgroups WHERE GroupID = ?",
        [groupId]
    );

    return rows[0]?.SupervisorID ?? null;
}

export async function getUserRoleID(userId: number): Promise<number | null> {
    const [rows] = await pool.execute<RoleRow[]>(
        "SELECT RoleID FROM users WHERE UserID = ?",
        [userId]
    );

    return rows[0]?.RoleID ?? null;
}

export async function getUsersByRole(roleId: number): Promise<UserSummaryRow[]> {
    const [rows] = await pool.execute<UserSummaryRow[]>(
        "SELECT UserID, FirstName, LastName FROM users WHERE RoleID = ? ORDER BY LastName ASC",
        [roleId]
    );

    return rows;
}

export async function getGroupMembersIDsByGroupID(groupId: number): Promise<number[]> {
    const [rows] = await pool.execute<MemberRow[]>(
        "SELECT UserID FROM groupmembers WHERE GroupID = ?",
        [groupId]
    );

    return rows.map((row) => row.UserID);
}

export async function getGroupMembersWithNames(groupId: number): Promise<UserSummaryRow[]> {
    const [rows] = await pool.execute<UserSummaryRow[]>(
        "SELECT u.UserID, u.FirstName, u.LastName FROM groupmembers gm JOIN users u ON gm.UserID = u.UserID WHERE gm.GroupID = ? ORDER BY u.LastName ASC",
        [groupId]
    );

    return rows;
}

export async function getGroupsForStudent(userId: number): Promise<StudentGroupRow[]> {
    const [rows] = await pool.execute<StudentGroupRow[]>(
        "SELECT pg.GroupID, pg.GroupName, p.ProjectID, p.Title, u.FirstName, u.LastName FROM groupmembers gm JOIN projectgroups pg ON gm.GroupID = pg.GroupID JOIN projects p ON pg.ProjectID = p.ProjectID LEFT JOIN users u ON pg.SupervisorID = u.UserID WHERE gm.UserID = ? ORDER BY p.Title ASC",
        [userId]
    );

    return rows;
}

export async function getGroupIDsSupervisedBy(userId: number): Promise<number[]> {
    const [rows] = await pool.execute<GroupIdRow[]>(
        "SELECT GroupID FROM projectgroups WHERE SupervisorID = ?",
        [userId]
    );

    return rows.map((row) => row.GroupID);
}

export async function getGroupIDsForModuleLeader(userId: number): Promise<number[]> {
    const [rows] = await pool.execute<GroupIdRow[]>(
        "SELECT pg.GroupID FROM projectgroups pg JOIN projects p ON pg.ProjectID = p.ProjectID WHERE p.ModuleLeaderID = ?",
        [userId]
    );

    return rows.map((row) => row.GroupID);
}

export async function getGroupsByProject(projectId: number): Promise<GroupRow[]> {
    const [rows] = await pool.execute<GroupRow[]>(
        "SELECT GroupID, ProjectID, GroupName, SupervisorID FROM projectgroups WHERE ProjectID = ? ORDER BY GroupName ASC",
        [projectId]
    );

    return rows;
}

export async function getGroupById(groupId: number): Promise<GroupRow | null> {
    const [rows] = await pool.execute<GroupRow[]>(
        "SELECT GroupID, ProjectID, GroupName, SupervisorID FROM projectgroups WHERE GroupID = ?",
        [groupId]
    );

    return rows[0] ?? null;
}

export async function createGroup(
    projectId: number,
    groupName: string,
    supervisorId: number | null
): Promise<number> {
    const [result] = await pool.execute<ResultSetHeader>(
        "INSERT INTO projectgroups (ProjectID, GroupName, SupervisorID) VALUES (?, ?, ?)",
        [projectId, groupName, supervisorId]
    );

    return result.insertId;
}

export async function isStudentInProject(projectId: number, userId: number): Promise<boolean> {
    const [rows] = await pool.execute<CountRow[]>(
        "SELECT COUNT(*) AS memberCount FROM groupmembers WHERE ProjectID = ? AND UserID = ?",
        [projectId, userId]
    );

    return rows[0].memberCount > 0;
}

export async function addGroupMember(
    groupId: number,
    projectId: number,
    userId: number
): Promise<number> {
    const [result] = await pool.execute<ResultSetHeader>(
        "INSERT INTO groupmembers (GroupID, ProjectID, UserID) VALUES (?, ?, ?)",
        [groupId, projectId, userId]
    );

    return result.insertId;
}

export async function setGroupSupervisor(
    groupId: number,
    supervisorId: number | null
): Promise<boolean> {
    const [result] = await pool.execute<ResultSetHeader>(
        "UPDATE projectgroups SET SupervisorID = ? WHERE GroupID = ?",
        [supervisorId, groupId]
    );

    return result.affectedRows > 0;
}

export async function getGroupLinks(groupId: number): Promise<LinkRow[]> {
    const [rows] = await pool.execute<LinkRow[]>(
        "SELECT LinkID, GroupID, Platform, URL, UpdatedAt FROM grouplinks WHERE GroupID = ?",
        [groupId]
    );

    return rows;
}

export async function saveGroupLink(
    groupId: number,
    platform: "GitHub" | "Trello",
    url: string
): Promise<void> {
    await pool.execute<ResultSetHeader>(
        "INSERT INTO grouplinks (GroupID, Platform, URL) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE URL = VALUES(URL)",
        [groupId, platform, url]
    );
}
