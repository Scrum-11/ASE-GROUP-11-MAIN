import {
    createProjectForUser,
    removeProject,
    SessionUser
} from "../src/backend/team_project_management/projectService";
import * as projectRepository from "../src/backend/team_project_management/projectRepository";

jest.mock("../src/backend/team_project_management/projectRepository");

const mockedProjectRepo = projectRepository as jest.Mocked<typeof projectRepository>;

describe("T-S4-02: createProjectForUser & removeProject", () => {
    const moduleLeader: SessionUser = { UserID: 1, RoleID: 3 };
    const studentUser: SessionUser = { UserID: 4, RoleID: 1 };

    const mockProject = {
        ProjectID: 100,
        Title: "Final Year Team Project",
        Description: "Core brief",
        ModuleLeaderID: 1,
        CreatedAt: new Date("2026-02-01T10:00:00Z")
    } as projectRepository.ProjectRow;

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("blocks a student from creating a project with 403 Access denied", async () => {
        await expect(
            createProjectForUser(studentUser, "Student Project", "Should fail")
        ).rejects.toMatchObject({
            status: 403,
            message: "Access denied"
        });
        expect(mockedProjectRepo.createProject).not.toHaveBeenCalled();
    });

    test("throws 400 when creating a project with a blank title", async () => {
        await expect(
            createProjectForUser(moduleLeader, "   ", "Description")
        ).rejects.toMatchObject({
            status: 400,
            message: "Project title is required"
        });
        expect(mockedProjectRepo.createProject).not.toHaveBeenCalled();
    });

    test("deletes a project when it has no assigned groups", async () => {
        mockedProjectRepo.getProjectById.mockResolvedValue(mockProject);
        mockedProjectRepo.projectHasGroups.mockResolvedValue(false);
        mockedProjectRepo.deleteProject.mockResolvedValue(true);

        const deleted = await removeProject(moduleLeader, 100);

        expect(deleted).toBe(true);
        expect(mockedProjectRepo.deleteProject).toHaveBeenCalledWith(100);
    });

    test("blocks deletion with 409 conflict when groups exist in the project", async () => {
        mockedProjectRepo.getProjectById.mockResolvedValue(mockProject);
        mockedProjectRepo.projectHasGroups.mockResolvedValue(true);

        await expect(removeProject(moduleLeader, 100)).rejects.toMatchObject({
            status: 409,
            message: "This project has groups and cannot be deleted"
        });
        expect(mockedProjectRepo.deleteProject).not.toHaveBeenCalled();
    });

    test("throws 403 when a student attempts to delete a project", async () => {
        await expect(removeProject(studentUser, 100)).rejects.toMatchObject({
            status: 403,
            message: "Access denied"
        });
        expect(mockedProjectRepo.deleteProject).not.toHaveBeenCalled();
    });
});
