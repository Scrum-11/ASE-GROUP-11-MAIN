import { addStudentToGroup } from "../src/backend/team_project_management/groupService";
import { ServiceError, SessionUser } from "../src/backend/team_project_management/projectService";
import * as groupRepository from "../src/backend/team_project_management/groupRepository";
import * as projectRepository from "../src/backend/team_project_management/projectRepository";

jest.mock("../src/backend/team_project_management/groupRepository");
jest.mock("../src/backend/team_project_management/projectRepository");

const mockedGroupRepo = groupRepository as jest.Mocked<typeof groupRepository>;
const mockedProjectRepo = projectRepository as jest.Mocked<typeof projectRepository>;

describe("T-S3-01: addStudentToGroup", () => {
    const moduleLeader: SessionUser = { UserID: 1, RoleID: 3 };
    const studentUser: SessionUser = { UserID: 5, RoleID: 1 };

    const mockGroup = {
        GroupID: 10,
        ProjectID: 100,
        GroupName: "Team Nova",
        SupervisorID: null
    } as groupRepository.GroupRow;

    const mockProject = {
        ProjectID: 100,
        Title: "Software Engineering Group Project",
        Description: "Semester 2 project",
        ModuleLeaderID: 1,
        CreatedAt: new Date("2026-02-01T10:00:00Z")
    } as projectRepository.ProjectRow;

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("adds a valid student who is not yet assigned to a group in the project", async () => {
        mockedGroupRepo.getGroupById.mockResolvedValue(mockGroup);
        mockedProjectRepo.getProjectById.mockResolvedValue(mockProject);
        mockedGroupRepo.getUserRoleID.mockResolvedValue(1);
        mockedGroupRepo.isStudentInProject.mockResolvedValue(false);
        mockedGroupRepo.addGroupMember.mockResolvedValue(55);

        const memberId = await addStudentToGroup(moduleLeader, 10, 5);

        expect(memberId).toBe(55);
        expect(mockedGroupRepo.addGroupMember).toHaveBeenCalledWith(10, 100, 5);
    });

    test("throws 409 conflict when the student is already assigned to a group in the same project", async () => {
        mockedGroupRepo.getGroupById.mockResolvedValue(mockGroup);
        mockedProjectRepo.getProjectById.mockResolvedValue(mockProject);
        mockedGroupRepo.getUserRoleID.mockResolvedValue(1);
        mockedGroupRepo.isStudentInProject.mockResolvedValue(true);

        await expect(addStudentToGroup(moduleLeader, 10, 5)).rejects.toMatchObject({
            status: 409,
            message: "This student is already assigned to a group in this project"
        });
        expect(mockedGroupRepo.addGroupMember).not.toHaveBeenCalled();
    });

    test("throws 409 conflict if database raises ER_DUP_ENTRY on concurrent insert", async () => {
        mockedGroupRepo.getGroupById.mockResolvedValue(mockGroup);
        mockedProjectRepo.getProjectById.mockResolvedValue(mockProject);
        mockedGroupRepo.getUserRoleID.mockResolvedValue(1);
        mockedGroupRepo.isStudentInProject.mockResolvedValue(false);
        mockedGroupRepo.addGroupMember.mockRejectedValue({ code: "ER_DUP_ENTRY" });

        await expect(addStudentToGroup(moduleLeader, 10, 5)).rejects.toMatchObject({
            status: 409,
            message: "This student is already assigned to a group in this project"
        });
    });

    test("throws 400 when target user does not have the Student role", async () => {
        mockedGroupRepo.getGroupById.mockResolvedValue(mockGroup);
        mockedProjectRepo.getProjectById.mockResolvedValue(mockProject);
        mockedGroupRepo.getUserRoleID.mockResolvedValue(2);

        await expect(addStudentToGroup(moduleLeader, 10, 8)).rejects.toMatchObject({
            status: 400,
            message: "Selected user is not a student"
        });
    });

    test("throws 403 when called by a non-Module Leader", async () => {
        await expect(addStudentToGroup(studentUser, 10, 5)).rejects.toThrow(ServiceError);
        await expect(addStudentToGroup(studentUser, 10, 5)).rejects.toMatchObject({
            status: 403
        });
    });

    test("throws 404 when the group does not exist", async () => {
        mockedGroupRepo.getGroupById.mockResolvedValue(null);

        await expect(addStudentToGroup(moduleLeader, 999, 5)).rejects.toMatchObject({
            status: 404,
            message: "Group not found"
        });
    });
});