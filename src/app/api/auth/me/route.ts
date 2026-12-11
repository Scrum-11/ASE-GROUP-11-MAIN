
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { checkSessions } from "@/backend/authentication_authorisation/session";
import pool from "@/backend/database";
import { RowDataPacket } from "mysql2";

export async function GET() {
    const cookieStore = await cookies();
    const token = cookieStore.get("sessionToken")?.value;

    if (!token) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await checkSessions(token);

    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [permissions] = await pool.execute<RowDataPacket[]>(
        `SELECT DISTINCT permissions.PermissionName
         FROM role_permissions
         JOIN permissions
         ON role_permissions.PermissionID = permissions.PermissionID
         WHERE role_permissions.RoleID = ?`,
        [user.RoleID]
    );

    return NextResponse.json({
        success: true,
        ID:user.UserID,
        FirstName: user.FirstName,
        LastName: user.LastName,
        RoleID: user.RoleID,
        permissions: permissions.map(p => p.PermissionName)
    });
}
