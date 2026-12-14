import { assignSupervisor } from "../src/backend/team_project_management/groupService";
import { SessionUser } from "../src/backend/team_project_management/projectService";
import * as groupRepository from "../src/backend/team_project_management/groupRepository";
import * as projectRepository from "../src/backend/team_project_management/projectRepository";

jest.mock("../src/backend/team_project_management/groupRepository");
jest.mock("../src/backend/team_project_management/projectRepository");

const mockedGroupRepo = groupRepository as jest.Mocked<typeof groupRepository>;
const mockedProjectRepo = projectRepository as jest.Mocked<typeof projectRepository>;

describe("US-S3-02: supervisor assignment rules", () => {
    const moduleLeader: SessionUser = { UserID: 1, RoleID: 3 };
    const otherModuleLeader: SessionUser = { UserID: 9, RoleID: 3 };
    const lecturerUser: SessionUser = { UserID: 3, RoleID: 2 };

    const mockGroup = {
        GroupID: 12,
        ProjectID: 100,
        GroupName: "Team Orion",
        SupervisorID: null
    } as groupRepository.GroupRow;

    const mockProject = {
        ProjectID: 100,
        Title: "Enterprise Systems",
        Description: null,
        ModuleLeaderID: 1,
        CreatedAt: new Date("2026-02-01T10:00:00Z")
    } as projectRepository.ProjectRow;

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("assigns a valid lecturer as group supervisor", async () => {
        mockedGroupRepo.getGroupById.mockResolvedValue(mockGroup);
        mockedProjectRepo.getProjectById.mockResolvedValue(mockProject);
        mockedGroupRepo.getUserRoleID.mockResolvedValue(2);
        mockedGroupRepo.setGroupSupervisor.mockResolvedValue(true);

        const result = await assignSupervisor(moduleLeader, 12, 3);

        expect(result).toBe(true);
        expect(mockedGroupRepo.setGroupSupervisor).toHaveBeenCalledWith(12, 3);
    });

    test("allows unassigning a supervisor by passing null", async () => {
        mockedGroupRepo.getGroupById.mockResolvedValue(mockGroup);
        mockedProjectRepo.getProjectById.mockResolvedValue(mockProject);
        mockedGroupRepo.setGroupSupervisor.mockResolvedValue(true);

        const result = await assignSupervisor(moduleLeader, 12, null);

        expect(result).toBe(true);
        expect(mockedGroupRepo.getUserRoleID).not.toHaveBeenCalled();
        expect(mockedGroupRepo.setGroupSupervisor).toHaveBeenCalledWith(12, null);
    });

    test("throws 400 when assigned user is not a lecturer", async () => {
        mockedGroupRepo.getGroupById.mockResolvedValue(mockGroup);
        mockedProjectRepo.getProjectById.mockResolvedValue(mockProject);
        mockedGroupRepo.getUserRoleID.mockResolvedValue(1);

        await expect(assignSupervisor(moduleLeader, 12, 5)).rejects.toMatchObject({
            status: 400,
            message: "Selected user is not a lecturer"
        });
        expect(mockedGroupRepo.setGroupSupervisor).not.toHaveBeenCalled();
    });

    test("throws 403 when a lecturer attempts to assign a supervisor", async () => {
        await expect(assignSupervisor(lecturerUser, 12, 3)).rejects.toMatchObject({
            status: 403,
            message: "Access Denied"
        });
    });

    test("throws 403 when a Module Leader does not own the project", async () => {
        mockedGroupRepo.getGroupById.mockResolvedValue(mockGroup);
        mockedProjectRepo.getProjectById.mockResolvedValue(mockProject);

        await expect(assignSupervisor(otherModuleLeader, 12, 3)).rejects.toMatchObject({
            status: 403,
            message: "Access Denied"
        });
    });
});
