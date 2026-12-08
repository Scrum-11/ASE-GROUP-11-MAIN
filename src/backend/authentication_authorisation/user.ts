
import pool from "../database";
import bcrypt from "bcryptjs";
import { ResultSetHeader, RowDataPacket } from "mysql2";

interface Role extends RowDataPacket {
    RoleID: number;
}

export async function registerUser(
    firstName: string,
    lastName: string,
    email: string,
    password: string,
    twoFactorEnabled: boolean = false
) {
    if (!firstName || !lastName || !email || !password) {
        throw new Error("All fields are required.");
    }

    if (password.length < 8) {
        throw new Error("Password must be at least 8 characters.");
    }

    const [existingUsers] = await pool.execute(
        "SELECT UserID FROM users WHERE Email = ?",
        [email]
    );

    if ((existingUsers as RowDataPacket[]).length > 0) {
        throw new Error("An account with this email already exists.");
    }

    const [roles] = await pool.execute<Role[]>(
        "SELECT RoleID FROM roles WHERE RoleName = ?",
        ["Student"]
    );

    if (roles.length === 0) {
        throw new Error("Student role does not exist.");
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const [result] = await pool.execute<ResultSetHeader>(
        `INSERT INTO users (FirstName, LastName, Email, PasswordHash, RoleID, TwoFactorEnabled) VALUES (?, ?, ?, ?, ?, ?)`,
        [
            firstName,
            lastName,
            email,
            passwordHash,
            roles[0].RoleID,
            twoFactorEnabled
        ]
    );

    return {
        success: true,
        userID: result.insertId,
        message: "Account created successfully."
    };
}

interface LoginUser extends RowDataPacket {
    UserID: number;
    FirstName: string;
    LastName: string;
    Email: string;
    PasswordHash: string;
    RoleID: number;
    TwoFactorEnabled: boolean;
}

export async function loginUser(email: string, password: string) {
    if (!email || !password) {
        throw new Error("Email and password are required.");
    }

    const [users] = await pool.execute<LoginUser[]>(
        "SELECT * FROM users WHERE Email = ?",
        [email]
    );

    if (users.length === 0) {
        throw new Error("No account found with this email.");
    }
    const user = users[0];

    const passwordMatch = await bcrypt.compare(password, user.PasswordHash);
    if (!passwordMatch) {
        throw new Error("Incorrect password.");
    }
    await pool.execute(
        "INSERT INTO loginhistory (UserID) VALUES (?)",
        [user.UserID]
    );
    return {
        success: true,
        userID: user.UserID,
        firstName: user.FirstName,
        lastName: user.LastName,
        email: user.Email,
        roleID: user.RoleID,
        twoFactorEnabled: Boolean(user.TwoFactorEnabled)
    };
}
