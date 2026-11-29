
import pool from "../database";
import { randomBytes, createHash } from "crypto";
import { RowDataPacket } from "mysql2";

export async function createSession(userId: number) {
    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");

    await pool.execute(
        "INSERT INTO Sessions (UserID, TokenHash, CreatedAt, ExpiresAt) VALUES (?, ?, NOW(), DATE_ADD(NOW(), INTERVAL 1 DAY))",
        [userId, tokenHash]
    );

    return token;
}

export async function checkSessions(token: string) {
    const tokenHash = createHash("sha256").update(token).digest("hex");

    const [users] = await pool.execute<RowDataPacket[]>(
        `SELECT Users.UserID, Users.FirstName, Users.LastName, Users.Email, Users.RoleID
         FROM Sessions
         JOIN Users ON Sessions.UserID = Users.UserID
         WHERE Sessions.TokenHash = ?
         AND Sessions.ExpiresAt > NOW()`,
        [tokenHash]
    );

    return users[0] || null;
}

export async function deleteSession(token: string) {
    const tokenHash = createHash("sha256").update(token).digest("hex");

    await pool.execute(
        "DELETE FROM Sessions WHERE TokenHash = ?",
        [tokenHash]
    );
}
