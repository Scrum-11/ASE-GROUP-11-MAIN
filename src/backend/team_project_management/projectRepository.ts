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

export interface MaterialRow extends RowDataPacket {
    ProjectMaterialID: number;
    ProjectID: number;
    FileName: string;
    FileType: "pdf" | "docx";
    FileSizeBytes: number;
    FilePath: string;
    UploadedAt: Date;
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

export async function getAllProjects(): Promise<ProjectRow[]> {
    const [rows] = await pool.execute<ProjectRow[]>(
        "SELECT ProjectID, Title, Description, ModuleLeaderID, CreatedAt FROM projects ORDER BY CreatedAt DESC"
    );

    return rows;
}

export async function getProjectsForStudent(userId: number): Promise<ProjectRow[]> {
    const [rows] = await pool.execute<ProjectRow[]>(
        `SELECT DISTINCT p.ProjectID, p.Title, p.Description, p.ModuleLeaderID, p.CreatedAt
         FROM projects p
         JOIN projectgroups pg ON p.ProjectID = pg.ProjectID
         JOIN groupmembers gm ON pg.GroupID = gm.GroupID
         WHERE gm.UserID = ?
         ORDER BY p.CreatedAt DESC`,
        [userId]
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

export async function addProjectMaterial(
    projectId: number,
    fileName: string,
    fileType: "pdf" | "docx",
    fileSizeBytes: number,
    filePath: string
): Promise<number> {
    const [result] = await pool.execute<ResultSetHeader>(
        "INSERT INTO projectmaterials (ProjectID, FileName, FileType, FileSizeBytes, FilePath) VALUES (?, ?, ?, ?, ?)",
        [projectId, fileName, fileType, fileSizeBytes, filePath]
    );

    return result.insertId;
}

export async function getProjectMaterials(projectId: number): Promise<MaterialRow[]> {
    const [rows] = await pool.execute<MaterialRow[]>(
        "SELECT ProjectMaterialID, ProjectID, FileName, FileType, FileSizeBytes, FilePath, UploadedAt FROM projectmaterials WHERE ProjectID = ? ORDER BY UploadedAt DESC",
        [projectId]
    );

    return rows;
}
