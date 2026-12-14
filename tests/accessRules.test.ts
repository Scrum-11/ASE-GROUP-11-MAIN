import { getProjectForUser, SessionUser } from "../src/backend/team_project_management/projectService";
import { listGroupMembers, createGroupInProject } from "../src/backend/team_project_management/groupService";
import * as groupRepository from "../src/backend/team_project_management/groupRepository";
import * as projectRepository from "../src/backend/team_project_management/projectRepository";

jest.mock("../src/backend/team_project_management/groupRepository");
jest.mock("../src/backend/team_project_management/projectRepository");

const mockedGroupRepo = groupRepository as jest.Mocked<typeof groupRepository>;
const mockedProjectRepo = projectRepository as jest.Mocked<typeof projectRepository>;

describe("Role-Based Access Rules (S3 & S4)", () => {
    const studentMember: SessionUser = { UserID: 5, RoleID: 1 };
    const studentOutsider: SessionUser = { UserID: 8, RoleID: 1 };
    const lecturerUser: SessionUser = { UserID: 3, RoleID: 2 };
    const adminUser: SessionUser = { UserID: 99, RoleID: 4 };

    const mockProject = {
        ProjectID: 100,
        Title: "Software Engineering Group Project",
        Description: "Core module project",
        ModuleLeaderID: 1,
        CreatedAt: new Date("2026-02-01T10:00:00Z")
    } as projectRepository.ProjectRow;

    const mockGroup = {
        GroupID: 10,
        ProjectID: 100,
        GroupName: "Team Nova",
        SupervisorID: 3
    } as groupRepository.GroupRow;

    const mockMembers = [
        { UserID: 5, FirstName: "Liam", LastName: "Carter" },
        { UserID: 6, FirstName: "Maya", LastName: "Patel" }
    ] as groupRepository.UserSummaryRow[];

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("T-S4-03: allows a lecturer to view project details via getProjectForUser", async () => {
        mockedProjectRepo.getProjectById.mockResolvedValue(mockProject);

        const project = await getProjectForUser(lecturerUser, 100);

        expect(project).toEqual(mockProject);
    });

    test("T-S3-07: allows a student who belongs to the group to read listGroupMembers", async () => {
        mockedGroupRepo.getGroupById.mockResolvedValue(mockGroup);
        mockedProjectRepo.getProjectById.mockResolvedValue(mockProject);
        mockedGroupRepo.getGroupMembersIDsByGroupID.mockResolvedValue([5, 6]);
        mockedGroupRepo.getGroupMembersWithNames.mockResolvedValue(mockMembers);

        const members = await listGroupMembers(studentMember, 10);

        expect(members).toEqual(mockMembers);
        expect(mockedGroupRepo.getGroupMembersWithNames).toHaveBeenCalledWith(10);
    });

    test("T-S3-08: blocks a student who is not in the group from reading listGroupMembers with 403", async () => {
        mockedGroupRepo.getGroupById.mockResolvedValue(mockGroup);
        mockedProjectRepo.getProjectById.mockResolvedValue(mockProject);
        mockedGroupRepo.getGroupMembersIDsByGroupID.mockResolvedValue([5, 6]);

        await expect(listGroupMembers(studentOutsider, 10)).rejects.toMatchObject({
            status: 403
        });
        expect(mockedGroupRepo.getGroupMembersWithNames).not.toHaveBeenCalled();
    });

    test("T-S3-09: allows an admin to create a group in another Module Leader's project", async () => {
        mockedProjectRepo.getProjectById.mockResolvedValue(mockProject);
        mockedGroupRepo.createGroup.mockResolvedValue(25);

        const newGroupId = await createGroupInProject(adminUser, 100, "Team Horizon");

        expect(newGroupId).toBe(25);
        expect(mockedGroupRepo.createGroup).toHaveBeenCalledWith(100, "Team Horizon", null);
    });
});
