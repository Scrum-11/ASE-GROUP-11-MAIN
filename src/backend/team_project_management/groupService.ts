import { use } from "react";
import {
    GroupRow,
    LinkRow,
    UserSummaryRow,
    StudentGroupRow,
    getUserRoleID,
    getUsersByRole,
    getGroupsByProject,
    getGroupById,
    createGroup,
    isStudentInProject,
    addGroupMember,
    setGroupSupervisor,
    getGroupMembersIDsByGroupID,
    getGroupMembersWithNames,
    getGroupsForStudent,
    getGroupLinks,
    saveGroupLink
} from "./groupRepository";
import { getProjectById } from "./projectRepository";
import { ServiceError, SessionUser } from "./projectService";

const STUDENT_ROLE_ID = 1;
const LECTURER_ROLE_ID = 2;
const MODULE_LEADER_ROLE_ID = 3;
const ADMIN_ROLE_ID = 4;

export interface StudentGroupDetails {
    GroupID: number;
    GroupName: string;
    ProjectID: number;
    Title: string;
    FirstName: string | null;
    LastName: string | null;
    members: UserSummaryRow[];
    links: LinkRow[];
}

function isDuplicateEntryError(err: unknown): boolean {
    return typeof err === "object" && err !== null && (err as { code?: string }).code === "ER_DUP_ENTRY";
}
function canManageProjects(user: SessionUser, moduleLeaderId: number): boolean {
    if (user.RoleID === ADMIN_ROLE_ID) {
        return true;
    }

    return user.RoleID === MODULE_LEADER_ROLE_ID &&
        moduleLeaderId === user.UserID;
}
function canViewProjects(user: SessionUser, moduleLeaderId: number): boolean {
    if (user.RoleID === LECTURER_ROLE_ID ||
        user.RoleID === ADMIN_ROLE_ID) {
        return true;
    }

    return user.RoleID === MODULE_LEADER_ROLE_ID &&
        moduleLeaderId === user.UserID;
}
export async function getMyGroups(user: SessionUser): Promise<StudentGroupDetails[]> {
    if (user.RoleID !== STUDENT_ROLE_ID) {
        throw new ServiceError("Access denied", 403);
    }

    const groups: StudentGroupRow[] = await getGroupsForStudent(user.UserID);

    return Promise.all(
        groups.map(async (group) => {
            const [members, links] = await Promise.all([
                getGroupMembersWithNames(group.GroupID),
                getGroupLinks(group.GroupID)
            ]);

            return {
                GroupID: group.GroupID,
                GroupName: group.GroupName,
                ProjectID: group.ProjectID,
                Title: group.Title,
                FirstName: group.FirstName,
                LastName: group.LastName,
                members,
                links
            };
        })
    );
}

export async function listPeopleForProject(
    user: SessionUser,
    projectId: number
): Promise<{ students: UserSummaryRow[]; lecturers: UserSummaryRow[] }> {
    const project = await getProjectById(projectId);
    if(!project){
        throw new ServiceError("Project not found",404);
    }
    if(!canViewProjects(user, project.ModuleLeaderID)){
        throw new ServiceError("Acess Denied",403);
    }
    const [students, lecturers] = await Promise.all([
        getUsersByRole(STUDENT_ROLE_ID),
        getUsersByRole(LECTURER_ROLE_ID)
    ]);
    return {students, lecturers};
}

export async function listGroupMembers(
    user: SessionUser,
    groupId: number
): Promise<UserSummaryRow[]> {
    const group = await getGroupById(groupId);
    if(!group){
        throw new ServiceError("Group not found", 404);

    }
    const project = await getProjectById(group.ProjectID);
    
    if(!project){
        throw new ServiceError("Project not found", 404);

    }

    if(user.RoleID === STUDENT_ROLE_ID){
        const memberIds = await getGroupMembersIDsByGroupID(groupId);
        if(!memberIds.includes(user.UserID)){
            throw new ServiceError("Acess denied", 403);
        }
    }else if(!canViewProjects(user, project.ModuleLeaderID)){
        throw new ServiceError("Acess denied", 403);
    }
    return getGroupMembersWithNames(groupId);
}

export async function listGroupsInProject(
    user: SessionUser,
    projectId: number
): Promise<GroupRow[]> {
    if(user.RoleID === STUDENT_ROLE_ID) {
        throw new ServiceError("Access denied", 403);
    }
    const project = await getProjectById(projectId);
    if (!project) {
        throw new ServiceError("Project not found", 404);
    }

    if (!canViewProjects(user, project.ModuleLeaderID)) {
        throw new ServiceError("Access denied", 403);
    }
    return getGroupsByProject(projectId);
}

export async function createGroupInProject(
    user: SessionUser,
    projectId: number,
    groupName: string
): Promise<number> {

    const project = await getProjectById(projectId);

    if (!project) {
        throw new ServiceError("Project not found", 404);
    }
    console.log("Group creation user:", user);
    console.log("Project module leader:", project.ModuleLeaderID);
    console.log("Can manage:", canManageProjects(user, project.ModuleLeaderID));
    if (!canManageProjects(user, project.ModuleLeaderID)) {
        throw new ServiceError("Access denied", 403);
    }

    const cleanGroupName = groupName.trim();
    if (!cleanGroupName) {
        throw new ServiceError("Group name is required", 400);
    }

    try {
        return await createGroup(projectId, cleanGroupName, null);
    } catch (err) {
        if (isDuplicateEntryError(err)) {
            throw new ServiceError("A group with this name already exists in this project", 409);
        }
        throw err;
    }
}

export async function addStudentToGroup(
    user: SessionUser,
    groupId: number,
    studentId: number
): Promise<number> {
    const group = await getGroupById(groupId);
    if (!group) {
        throw new ServiceError("Group not found", 404);
    }

    const project = await getProjectById(group.ProjectID);
    if(!project){
        throw new ServiceError("Project not found", 404);
    }
    if(!canManageProjects(user, project.ModuleLeaderID)){
        throw new ServiceError("Access Denied",403)
    }


    const roleId = await getUserRoleID(studentId);
    if (roleId !== STUDENT_ROLE_ID) {
        throw new ServiceError("Selected user is not a student", 400);
    }

    const alreadyAssigned = await isStudentInProject(group.ProjectID, studentId);
    if (alreadyAssigned) {
        throw new ServiceError("This student is already assigned to a group in this project", 409);
    }

    try {
        return await addGroupMember(groupId, group.ProjectID, studentId);
    } catch (err) {
        if (isDuplicateEntryError(err)) {
            throw new ServiceError("This student is already assigned to a group in this project", 409);
        }
        throw err;
    }
}

export async function assignSupervisor(
    user: SessionUser,
    groupId: number,
    supervisorId: number | null
): Promise<boolean> {


    const group = await getGroupById(groupId);
    if (!group) {
        throw new ServiceError("Group not found", 404);
    }

    const project = await getProjectById(group.ProjectID);
    if(!project){
        throw new ServiceError("Project not found", 404);
    }
    if(!canManageProjects(user, project.ModuleLeaderID)){
        throw new ServiceError("Access Denied",403)
    }
    
    if (supervisorId !== null) {
        const roleId = await getUserRoleID(supervisorId);
        if (roleId !== LECTURER_ROLE_ID) {
            throw new ServiceError("Selected user is not a lecturer", 400);
        }
    }

    return setGroupSupervisor(groupId, supervisorId);
}

export async function saveLink(
    user: SessionUser,
    groupId: number,
    platform: "GitHub" | "Trello",
    url: string
): Promise<void> {
    const group = await getGroupById(groupId);
    if (!group) {
        throw new ServiceError("Group not found", 404);
    }

    const memberIds = await getGroupMembersIDsByGroupID(groupId);
    if (!memberIds.includes(user.UserID)) {
        throw new ServiceError("Access denied", 403);
    }

    const cleanUrl = url.trim();
    if (platform === "GitHub" && !cleanUrl.startsWith("https://github.com/")) {
        throw new ServiceError("GitHub link must start with https://github.com/", 400);
    }

    if (platform === "Trello" && !cleanUrl.startsWith("https://trello.com/")) {
        throw new ServiceError("Trello link must start with https://trello.com/", 400);
    }

    await saveGroupLink(groupId, platform, cleanUrl);
}

export async function getLinks(groupId: number): Promise<LinkRow[]> {
    const group = await getGroupById(groupId);
    if (!group) {
        throw new ServiceError("Group not found", 404);
    }

    return getGroupLinks(groupId);
}
