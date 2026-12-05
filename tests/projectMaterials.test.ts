import {
    validateMaterial,
    uploadMaterial,
    SessionUser
} from "../src/backend/team_project_management/projectService";
import * as projectRepository from "../src/backend/team_project_management/projectRepository";

jest.mock("../src/backend/team_project_management/projectRepository");

const mockedProjectRepo = projectRepository as jest.Mocked<typeof projectRepository>;

describe("T-S4-01: validateMaterial & uploadMaterial", () => {
    const moduleLeader: SessionUser = { UserID: 1, RoleID: 3 };
    const tenMegabytes = 10 * 1024 * 1024;

    const mockProject = {
        ProjectID: 100,
        Title: "Cloud Architecture",
        Description: "Brief",
        ModuleLeaderID: 1,
        CreatedAt: new Date("2026-02-01T10:00:00Z")
    } as projectRepository.ProjectRow;

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("accepts valid .pdf and .docx files up to 10 MB", () => {
        expect(() => validateMaterial("brief.pdf", 1024)).not.toThrow();
        expect(() => validateMaterial("specification.DOCX", tenMegabytes)).not.toThrow();
    });

    test("rejects unsupported file extensions with 400", () => {
        expect(() => validateMaterial("malware.exe", 2048)).toThrow(
            "Only PDF or DOCX files can be uploaded"
        );
        expect(() => validateMaterial("diagram.png", 2048)).toThrow(
            "Only PDF or DOCX files can be uploaded"
        );
    });

    test("rejects empty (0-byte) files with 400", () => {
        expect(() => validateMaterial("empty.pdf", 0)).toThrow("File is empty");
    });

    test("rejects files larger than 10 MB with 400", () => {
        expect(() => validateMaterial("huge.pdf", tenMegabytes + 1)).toThrow(
            "File must be 10 MB or smaller"
        );
    });

    test("persists valid material metadata for the owning Module Leader", async () => {
        mockedProjectRepo.getProjectById.mockResolvedValue(mockProject);
        mockedProjectRepo.addProjectMaterial.mockResolvedValue(77);

        const materialId = await uploadMaterial(
            moduleLeader,
            100,
            "brief.pdf",
            5120,
            "uploads/projects/100/170000-brief.pdf"
        );

        expect(materialId).toBe(77);
        expect(mockedProjectRepo.addProjectMaterial).toHaveBeenCalledWith(
            100,
            "brief.pdf",
            "pdf",
            5120,
            "uploads/projects/100/170000-brief.pdf"
        );
    });
});
