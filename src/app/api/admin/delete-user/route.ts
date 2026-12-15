import { NextResponse } from "next/server";
import {cookies} from "next/headers";
import { checkSessions } from "@/backend/authentication_authorisation/session";
import pool from "@/backend/database";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import { use } from "react";

export async function DELETE(request: Request){
    try{
        const cookieStore = await cookies();
        const token = cookieStore.get("sessionToken")?.value;

        if(!token){
            return NextResponse.json(
                {message: "unauthorised"},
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
        
        const {email} = await request.json();

        if(!email){
            return NextResponse.json(
                {message: "Email is required"},
                {status: 400}
            );
        }
        const connection = await pool.getConnection();

        try{
            await connection.beginTransaction();
            const [users] = await connection.execute<RowDataPacket[]>(
                "SELECT UserID FROM users WHERE Email = ? AND RoleID != 4 FOR UPDATE",
                [email]
            );

            if(users.length == 0){
                await connection.rollback();
                return NextResponse.json(
                    { message: "User not found or cannot be deleted." },
                    { status: 404 }
                );

            }

            const userID = users[0].UserID;
            await connection.execute(
                "DELETE FROM loginhistory WHERE UserID = ?",
                [userID]
            );

            await connection.execute(
                "DELETE FROM sessions WHERE UserID = ?",
                [userID]
            );

            await connection.execute(
                "DELETE FROM users WHERE UserID = ? AND RoleID != 4",
                [userID]
            );
            await connection.commit();
            return NextResponse.json({
                success: true,
                message: "Account deleted successfully"
            });

        }catch(error){
            await connection.rollback();
            throw error;
        }finally{
            connection.release();
        }
    
    }catch (error){
        console.error("Delete user error:", error)
        
        return NextResponse.json(
            {mesage: "Something went wrong."},
            {status: 500}
        );
    }
}