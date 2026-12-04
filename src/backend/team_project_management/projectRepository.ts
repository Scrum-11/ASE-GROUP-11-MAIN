// S4 Project Management - project repository
// Database functions for projects and project materials

import pool from "../database";
import { RowDataPacket, ResultSetHeader } from "mysql2";

export interface ProjectRow extends RowDataPacket {
    ProjectID: number;
    Title: string;
    Description: string | null;
    ModuleLeaderID: number;
    CreatedAt: Date;
}

interface CountRow extends RowDataPacket {
    groupCount: number;
}

export async function createProject(
    title: string,
    description: string | null,
    moduleLeaderId: number
): Promise<number> {
    const [result] = await pool.execute<ResultSetHeader>(
        "INSERT INTO projects (Title, Description, ModuleLeaderID) VALUES (?, ?, ?)",
        [title, description, moduleLeaderId]
    );

    return result.insertId;
}

export async function getProjectsByModuleLeader(moduleLeaderId: number): Promise<ProjectRow[]> {
    const [rows] = await pool.execute<ProjectRow[]>(
        "SELECT ProjectID, Title, Description, ModuleLeaderID, CreatedAt FROM projects WHERE ModuleLeaderID = ? ORDER BY CreatedAt DESC",
        [moduleLeaderId]
    );

    return rows;
}

export async function getProjectById(projectId: number): Promise<ProjectRow | null> {
    const [rows] = await pool.execute<ProjectRow[]>(
        "SELECT ProjectID, Title, Description, ModuleLeaderID, CreatedAt FROM projects WHERE ProjectID = ?",
        [projectId]
    );

    return rows[0] ?? null;
}

export async function updateProject(
    projectId: number,
    title: string,
    description: string | null
): Promise<boolean> {
    const [result] = await pool.execute<ResultSetHeader>(
        "UPDATE projects SET Title = ?, Description = ? WHERE ProjectID = ?",
        [title, description, projectId]
    );

    return result.affectedRows > 0;
}

export async function deleteProject(projectId: number): Promise<boolean> {
    const [result] = await pool.execute<ResultSetHeader>(
        "DELETE FROM projects WHERE ProjectID = ?",
        [projectId]
    );

    return result.affectedRows > 0;
}

export async function projectHasGroups(projectId: number): Promise<boolean> {
    const [rows] = await pool.execute<CountRow[]>(
        "SELECT COUNT(*) AS groupCount FROM projectgroups WHERE ProjectID = ?",
        [projectId]
    );

    return rows[0].groupCount > 0;
}
