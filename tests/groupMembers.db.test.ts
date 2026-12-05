import pool from "../src/backend/database";
import { ResultSetHeader, RowDataPacket } from "mysql2";

interface UserIdRow extends RowDataPacket {
    UserID: number;
}

describe("T-S3-02: groupmembers database uniqueness constraint", () => {
    let createdProjectId: number | null = null;
    let createdGroupAId: number | null = null;
    let createdGroupBId: number | null = null;
    let studentUserId: number;
    let moduleLeaderUserId: number;

    beforeAll(async () => {
        const [leaders] = await pool.execute<UserIdRow[]>(
            "SELECT UserID FROM users WHERE RoleID = 3 LIMIT 1"
        );
        const [students] = await pool.execute<UserIdRow[]>(
            "SELECT UserID FROM users WHERE RoleID = 1 LIMIT 1"
        );

        if (!leaders.length || !students.length) {
            throw new Error("Seed users (RoleID 1 and RoleID 3) must exist in users table before running DB tests");
        }

        moduleLeaderUserId = leaders[0].UserID;
        studentUserId = students[0].UserID;

        const [projectResult] = await pool.execute<ResultSetHeader>(
            "INSERT INTO projects (Title, Description, ModuleLeaderID) VALUES (?, ?, ?)",
            [`DB Constraint Test ${Date.now()}`, "Automated test project", moduleLeaderUserId]
        );
        createdProjectId = projectResult.insertId;

        const [groupAResult] = await pool.execute<ResultSetHeader>(
            "INSERT INTO projectgroups (ProjectID, GroupName, SupervisorID) VALUES (?, ?, ?)",
            [createdProjectId, "Test Group Alpha", null]
        );
        createdGroupAId = groupAResult.insertId;

        const [groupBResult] = await pool.execute<ResultSetHeader>(
            "INSERT INTO projectgroups (ProjectID, GroupName, SupervisorID) VALUES (?, ?, ?)",
            [createdProjectId, "Test Group Beta", null]
        );
        createdGroupBId = groupBResult.insertId;
    });

    afterAll(async () => {
        if (createdProjectId !== null) {
            await pool.execute("DELETE FROM groupmembers WHERE ProjectID = ?", [createdProjectId]);
            await pool.execute("DELETE FROM projectgroups WHERE ProjectID = ?", [createdProjectId]);
            await pool.execute("DELETE FROM projects WHERE ProjectID = ?", [createdProjectId]);
        }
        await pool.end();
    });

    test("rejects inserting the same student twice in the same project with ER_DUP_ENTRY", async () => {
        await pool.execute<ResultSetHeader>(
            "INSERT INTO groupmembers (GroupID, ProjectID, UserID) VALUES (?, ?, ?)",
            [createdGroupAId, createdProjectId, studentUserId]
        );

        await expect(
            pool.execute<ResultSetHeader>(
                "INSERT INTO groupmembers (GroupID, ProjectID, UserID) VALUES (?, ?, ?)",
                [createdGroupBId, createdProjectId, studentUserId]
            )
        ).rejects.toMatchObject({
            code: "ER_DUP_ENTRY"
        });
    });
});
