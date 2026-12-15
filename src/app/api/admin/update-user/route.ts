import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { checkSessions } from "@/backend/authentication_authorisation/session";
import pool from "@/backend/database";
import { ResultSetHeader, RowDataPacket } from "mysql2";

export async function GET(request: Request){
    try{
        const cookieStore = await cookies();
        const token = cookieStore.get("sessionToken")?.value;

        if (!token){
            return NextResponse.json(
                {message: "unauthorised"},
                {status: 401}
            );
        }
        const admin = await checkSessions(token);
        
        if(!admin || admin.RoleID !== 4 ){
            return NextResponse.json(
                {message: "Access denied"},
                {status: 403}
            );
        }
        const email = new URL(request.url).searchParams.get("email");

        if(!email){
            return NextResponse.json(
                {message: "Email is required."},
                {status: 400}
            );
        }

        const [users] = await pool.execute<RowDataPacket[]>(
            `SELECT UserID, firstName, lastName, Email, RoleID
            FROM users
            WHERE Email = ? AND RoleID != 4`,
            [email]
        );

        if (users.length === 0){
            return NextResponse.json(
                {message: "User not found or cannot be edited."},
                {status: 404}
            );
        }

        const [roles] = await pool.execute<RowDataPacket[]>(
            `SELECT RoleID, RoleName
            FROM roles
            WHERE RoleID != 4`
        );
        return NextResponse.json({
            success: true,
            user: users[0],
            roles
        });
    }catch (error){
        console.error("Find user error", error);
        return NextResponse.json(
            { message: "Something went wrong." },
            { status: 500 }
        );
    }
}

export async function PATCH(request: Request){
    try{
        const cookieStore = await cookies();
        const token = cookieStore.get("sessionToken")?.value;
        if(!token){
            return NextResponse.json(
                {message: "Unauthorised"},
                {status: 401}
            );
        }
        const admin = await checkSessions(token);
        if(!admin || admin.RoleID !==4){
            return NextResponse.json(
                {message: "Access denied."},
                {status: 403}
            );
        }
        const {userID, firstName, lastName, roleID} = await request.json();
        if(!Number.isInteger(Number(userID))|| !firstName?.trim()|| !lastName?.trim()||!Number.isInteger(Number(roleID))|| Number(roleID)< 1 || Number(roleID) > 3){
            return NextResponse.json(
                {message: "Please provide valid account information"},
                {status: 400}
            );
        }
        const [users] = await pool.execute<RowDataPacket[]>(
            "SELECT UserID FROM users WHERE UserID = ? AND RoleID != 4",
            [userID]
        );
        if (users.length === 0){
            return NextResponse.json(
                {message: "User not found or cannot be edited"},
                {status: 404}
            );
        }
        const [result] = await pool.execute<ResultSetHeader>(
            `UPDATE users
            SET firstName = ?, lastName = ?, RoleID = ?
            WHERE UserID = ? AND RoleID != 4`,
            [firstName.trim(), lastName.trim(), roleID, userID]
        );
        if(result.affectedRows === 0){
            return NextResponse.json(
                {message: "No changes were made."},
                {status: 400}
            );
        }
        return NextResponse.json({
            success: true,
            message: "Account updated successfully"
        })
    }catch(error){
        console.error("Update user error:", error);
        return NextResponse.json(
            {message: "Something went wrong."},
            {status:500}
        );
    }
}