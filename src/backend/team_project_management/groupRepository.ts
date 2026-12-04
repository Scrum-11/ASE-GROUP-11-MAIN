// S3 Team Management - group repository
// Database functions for groups, members and supervisors (used by S7 reports and S5/S6 dashboard)

import pool from "../database";
import { RowDataPacket } from "mysql2";

interface SupervisorRow extends RowDataPacket {
    SupervisorID: number | null;
}

interface MemberRow extends RowDataPacket {
    UserID: number;
}

interface GroupIdRow extends RowDataPacket {
    GroupID: number;
}

export async function getGroupSupervisorIDFromGroupID(groupId: number): Promise<number | null> {
    const [rows] = await pool.execute<SupervisorRow[]>(
        "SELECT SupervisorID FROM projectgroups WHERE GroupID = ?",
        [groupId]
    );

    return rows[0]?.SupervisorID ?? null;
}

export async function getGroupMembersIDsByGroupID(groupId: number): Promise<number[]> {
    const [rows] = await pool.execute<MemberRow[]>(
        "SELECT UserID FROM groupmembers WHERE GroupID = ?",
        [groupId]
    );

    return rows.map((row) => row.UserID);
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
