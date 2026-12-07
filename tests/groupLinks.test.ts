import { saveLink, getLinks } from "../src/backend/team_project_management/groupService";
import { SessionUser } from "../src/backend/team_project_management/projectService";
import * as groupRepository from "../src/backend/team_project_management/groupRepository";

jest.mock("../src/backend/team_project_management/groupRepository");

const mockedGroupRepo = groupRepository as jest.Mocked<typeof groupRepository>;

describe("T-S3-03: saveLink & getLinks", () => {
    const memberStudent: SessionUser = { UserID: 5, RoleID: 1 };
    const nonMemberStudent: SessionUser = { UserID: 6, RoleID: 1 };

    const mockGroup = {
        GroupID: 10,
        ProjectID: 100,
        GroupName: "Team Nova",
        SupervisorID: 3
    } as groupRepository.GroupRow;

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("saves a valid GitHub URL when submitted by a group member", async () => {
        mockedGroupRepo.getGroupById.mockResolvedValue(mockGroup);
        mockedGroupRepo.getGroupMembersIDsByGroupID.mockResolvedValue([5, 7]);
        mockedGroupRepo.saveGroupLink.mockResolvedValue();

        await saveLink(memberStudent, 10, "GitHub", "  https://github.com/team-11/engagetrack  ");

        expect(mockedGroupRepo.saveGroupLink).toHaveBeenCalledWith(
            10,
            "GitHub",
            "https://github.com/team-11/engagetrack"
        );
    });

    test("saves a valid Trello URL when submitted by a group member", async () => {
        mockedGroupRepo.getGroupById.mockResolvedValue(mockGroup);
        mockedGroupRepo.getGroupMembersIDsByGroupID.mockResolvedValue([5, 7]);
        mockedGroupRepo.saveGroupLink.mockResolvedValue();

        await saveLink(memberStudent, 10, "Trello", "https://trello.com/b/abc123/sprint-board");

        expect(mockedGroupRepo.saveGroupLink).toHaveBeenCalledWith(
            10,
            "Trello",
            "https://trello.com/b/abc123/sprint-board"
        );
    });

    test("rejects a non-GitHub URL for GitHub platform with 400", async () => {
        mockedGroupRepo.getGroupById.mockResolvedValue(mockGroup);
        mockedGroupRepo.getGroupMembersIDsByGroupID.mockResolvedValue([5]);

        await expect(
            saveLink(memberStudent, 10, "GitHub", "https://gitlab.com/team-11/repo")
        ).rejects.toMatchObject({
            status: 400,
            message: "GitHub link must start with https://github.com/"
        });
        expect(mockedGroupRepo.saveGroupLink).not.toHaveBeenCalled();
    });

    test("rejects a non-Trello URL for Trello platform with 400", async () => {
        mockedGroupRepo.getGroupById.mockResolvedValue(mockGroup);
        mockedGroupRepo.getGroupMembersIDsByGroupID.mockResolvedValue([5]);

        await expect(
            saveLink(memberStudent, 10, "Trello", "https://notion.so/board")
        ).rejects.toMatchObject({
            status: 400,
            message: "Trello link must start with https://trello.com/"
        });
    });

    test("throws 403 when a user who is not in the group tries to update links", async () => {
        mockedGroupRepo.getGroupById.mockResolvedValue(mockGroup);
        mockedGroupRepo.getGroupMembersIDsByGroupID.mockResolvedValue([5, 7]);

        await expect(
            saveLink(nonMemberStudent, 10, "GitHub", "https://github.com/team-11/engagetrack")
        ).rejects.toMatchObject({
            status: 403,
            message: "Access denied"
        });
    });

    test("returns saved links for a valid group", async () => {
        const mockLinks = [
            {
                LinkID: 1,
                GroupID: 10,
                Platform: "GitHub",
                URL: "https://github.com/team-11/engagetrack",
                UpdatedAt: new Date("2026-03-01T12:00:00Z")
            }
        ] as groupRepository.LinkRow[];

        mockedGroupRepo.getGroupById.mockResolvedValue(mockGroup);
        mockedGroupRepo.getGroupLinks.mockResolvedValue(mockLinks);

        const links = await getLinks(10);

        expect(links).toEqual(mockLinks);
    });
});