
import pool from "../database";
import { randomInt, randomBytes, createHash, timingSafeEqual } from "crypto";
import { RowDataPacket } from "mysql2";
import { SendEmail } from "./email";

export async function generateTwoFactorCode(userID: number, email: string) {
    const code = randomInt(100000, 1000000).toString();
    const challengeToken = randomBytes(32).toString("hex");

    const codeHash = createHash("sha256").update(code).digest("hex");
    const challengeTokenHash = createHash("sha256").update(challengeToken).digest("hex");

    await pool.execute(
        `INSERT INTO twofactorcodes (UserID, CodeHash, ChallengeTokenHash, ExpiresAt, Attempts)
         VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL 5 MINUTE), 0)
         ON DUPLICATE KEY UPDATE
         CodeHash = VALUES(CodeHash),
         ChallengeTokenHash = VALUES(ChallengeTokenHash),
         ExpiresAt = VALUES(ExpiresAt),
         Attempts = 0`,
        [userID, codeHash, challengeTokenHash]
    );

    await SendEmail(email, code);

    return challengeToken;
}

export async function verifyTwoFactorCode(challengeToken: string, code: string) {
    if (!challengeToken || !/^\d{6}$/.test(code)) {
        return null;
    }

    const challengeHash = createHash("sha256").update(challengeToken).digest("hex");

    const [rows] = await pool.execute<RowDataPacket[]>(
        "SELECT * FROM twofactorcodes WHERE ChallengeTokenHash = ?",
        [challengeHash]
    );

    if (rows.length === 0) {
        return null;
    }

    const record = rows[0];

    if (record.Attempts >= 5) {
        await pool.execute(
            "DELETE FROM twofactorcodes WHERE UserID = ?",
            [record.UserID]
        );
        return null;
    }

    if (new Date(record.ExpiresAt).getTime() <= Date.now()) {
        await pool.execute(
            "DELETE FROM twofactorcodes WHERE UserID = ?",
            [record.UserID]
        );
        return null;
    }

    const codeHash = createHash("sha256").update(code).digest("hex");

    if (!timingSafeEqual(Buffer.from(codeHash, "hex"), Buffer.from(record.CodeHash, "hex"))) {
        await pool.execute(
            "UPDATE twofactorcodes SET Attempts = Attempts + 1 WHERE UserID = ?",
            [record.UserID]
        );
        return null;
    }

    await pool.execute(
        "DELETE FROM twofactorcodes WHERE UserID = ?",
        [record.UserID]
    );

    return Number(record.UserID);
}
