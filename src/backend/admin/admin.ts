
import pool from "../database";
import bcrypt from "bcryptjs";
import { ResultSetHeader, RowDataPacket } from "mysql2";

export async function registerAdmin(
    firstName: string,
    lastName: string,
    email: string,
    password: string
) {
    if (!firstName || !lastName || !email || !password) {
        throw new Error("All fields are required.");
    }

    if (password.length < 8) {
        throw new Error("Password must be at least 8 characters.");
    }

    const [existingAdmins] = await pool.execute<RowDataPacket[]>(
        "SELECT UserID FROM admin WHERE Email = ?",
        [email]
    );

    if (existingAdmins.length > 0) {
        throw new Error("An admin account with this email already exists.");
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const [result] = await pool.execute<ResultSetHeader>(
        `INSERT INTO admin (FirstName, LastName, Email, PasswordHash, RoleID)
         VALUES (?, ?, ?, ?, ?)`,
        [firstName, lastName, email, passwordHash, 4]
    );

    return {
        success: true,
        userID: result.insertId,
        message: "Admin account created successfully."
    };
}

interface Admin extends RowDataPacket {
    UserID: number;
    FirstName: string;
    LastName: string;
    Email: string;
    PasswordHash: string;
    RoleID: number;
}

export async function loginAdmin(email: string, password: string) {
    if (!email || !password) {
        throw new Error("Email and password are required.");
    }

    const [admins] = await pool.execute<Admin[]>(
        "SELECT * FROM admin WHERE Email = ?",
        [email]
    );

    if (admins.length === 0) {
        throw new Error("No admin account found with this email.");
    }

    const admin = admins[0];

    const passwordMatch = await bcrypt.compare(password, admin.PasswordHash);

    if (!passwordMatch) {
        throw new Error("Incorrect password.");
    }

    return {
        success: true,
        userID: admin.UserID,
        firstName: admin.FirstName,
        lastName: admin.LastName,
        email: admin.Email,
        roleID: admin.RoleID
    };
}
