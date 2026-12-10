// S4 Project Management - project service
// Business rules for projects and materials: role checks, validation, delete rules

import { use } from "react";
import {
    ProjectRow,
    MaterialRow,
    createProject,
    getProjectsByModuleLeader,
    getAllProjects,
    getProjectsForStudent,
    getProjectById,
    updateProject,
    deleteProject,
    projectHasGroups,
    addProjectMaterial,
    getProjectMaterials
} from "./projectRepository";



export class ServiceError extends Error {
    status: number;

    constructor(message: string, status: number) {
        super(message);
        this.name = "ServiceError";
        this.status = status;
    }
}

export interface SessionUser {
    UserID: number;
    RoleID: number;
}

const STUDENT_ROLE_ID = 1;
const LECTURER_ROLE_ID = 2;
const MODULE_LEADER_ROLE_ID = 3;
const ADMIN_ROLE_ID = 4;

const MAX_MATERIAL_SIZE_BYTES = 10 * 1024 * 1024;

export function validateMaterial(fileName: string, sizeBytes: number): "pdf" | "docx" {
    const lowerName = fileName.trim().toLowerCase();

    let fileType: "pdf" | "docx";
    if (lowerName.endsWith(".pdf") && lowerName.length > 4) {
        fileType = "pdf";
    } else if (lowerName.endsWith(".docx") && lowerName.length > 5) {
        fileType = "docx";
    } else {
        throw new ServiceError("Only PDF or DOCX files can be uploaded", 400);
    }

    if (sizeBytes <= 0) {
        throw new ServiceError("File is empty", 400);
    }

    if (sizeBytes > MAX_MATERIAL_SIZE_BYTES) {
        throw new ServiceError("File must be 10 MB or smaller", 400);
    }

    return fileType;
}

export async function createProjectForUser(
    user: SessionUser,
    title: string,
    description?: string | null
): Promise<number> {
    if (user.RoleID !== MODULE_LEADER_ROLE_ID && user.RoleID !== ADMIN_ROLE_ID) {
        throw new ServiceError("Access denied", 403);
    }

    const cleanTitle = title.trim();
    if (!cleanTitle) {
        throw new ServiceError("Project title is required", 400);
    }

    const cleanDescription = description && description.trim() ? description.trim() : null;

    return createProject(cleanTitle, cleanDescription, user.UserID);
}

export async function getMyProjects(user: SessionUser): Promise<ProjectRow[]> {
    if(user.RoleID === STUDENT_ROLE_ID){
        return getProjectsForStudent(user.UserID);
    }
    if(user.RoleID === LECTURER_ROLE_ID|| user.RoleID === ADMIN_ROLE_ID){
        return getAllProjects();
    }
    if(user.RoleID === MODULE_LEADER_ROLE_ID){
        return getProjectsByModuleLeader(user.UserID);
    }
    throw new ServiceError("Acess Denied", 403);
}

export async function getProjectForUser(user: SessionUser, projectId: number): Promise<ProjectRow> {

    const project = await getProjectById(projectId);
    if (!project) {
        throw new ServiceError("Project not found", 404);
    }
    if(user.RoleID === ADMIN_ROLE_ID || user.RoleID === LECTURER_ROLE_ID){
        return project;
    }

    if (user.RoleID !== MODULE_LEADER_ROLE_ID) {
        throw new ServiceError("Access denied", 403);
    }
    if (project.ModuleLeaderID !== user.UserID) {
        throw new ServiceError("Access denied", 403);
    }

    return project;
}

export async function editProject(
    user: SessionUser,
    projectId: number,
    title: string,
    description?: string | null
): Promise<boolean> {
    if (user.RoleID !== MODULE_LEADER_ROLE_ID) {
        throw new ServiceError("Access denied", 403);
    }

    const project = await getProjectById(projectId);
    if (!project) {
        throw new ServiceError("Project not found", 404);
    }

    if (project.ModuleLeaderID !== user.UserID) {
        throw new ServiceError("Access denied", 403);
    }

    const cleanTitle = title.trim();
    if (!cleanTitle) {
        throw new ServiceError("Project title is required", 400);
    }

    const cleanDescription = description && description.trim() ? description.trim() : null;

    return updateProject(projectId, cleanTitle, cleanDescription);
}

export async function removeProject(user: SessionUser, projectId: number): Promise<boolean> {
    if (user.RoleID !== MODULE_LEADER_ROLE_ID) {
        throw new ServiceError("Access denied", 403);
    }

    const project = await getProjectById(projectId);
    if (!project) {
        throw new ServiceError("Project not found", 404);
    }

    if (project.ModuleLeaderID !== user.UserID) {
        throw new ServiceError("Access denied", 403);
    }

    const hasGroups = await projectHasGroups(projectId);
    if (hasGroups) {
        throw new ServiceError("This project has groups and cannot be deleted", 409);
    }

    return deleteProject(projectId);
}

export async function uploadMaterial(
    user: SessionUser,
    projectId: number,
    fileName: string,
    sizeBytes: number,
    filePath: string
): Promise<number> {
    if (user.RoleID !== MODULE_LEADER_ROLE_ID) {
        throw new ServiceError("Access denied", 403);
    }

    const project = await getProjectById(projectId);
    if (!project) {
        throw new ServiceError("Project not found", 404);
    }

    if (project.ModuleLeaderID !== user.UserID) {
        throw new ServiceError("Access denied", 403);
    }

    const fileType = validateMaterial(fileName, sizeBytes);

    return addProjectMaterial(projectId, fileName.trim(), fileType, sizeBytes, filePath);
}

export async function listMaterials(
    user: SessionUser,
    projectId: number
): Promise<MaterialRow[]> {
    const project = await getProjectById(projectId);
    if (!project) {
        throw new ServiceError("Project not found", 404);
    }

    return getProjectMaterials(projectId);
}