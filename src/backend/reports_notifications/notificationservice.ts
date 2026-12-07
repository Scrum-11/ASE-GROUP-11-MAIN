import { report } from "process";
import pool from "../database";
import { ResultSetHeader, RowDataPacket } from "mysql2";

interface NotificationRow extends RowDataPacket{
    NotificationID :number;
    RecieverID :number;
    ReportID :string|null;
    Title :string;
    Content :string;
    Status :string;
    GeneratedDate :string;
}

export async function getUsersNotifications(userId:number):Promise<NotificationRow[]> {
    if (!Number.isInteger(userId)||userId<=0){throw new Error("Invalid User ID")}
    //TODO VERIFY USER

    const [rows] = await pool.execute<NotificationRow[]> (
        `SELECT * FROM notification WHERE RecieverID = ? ORDER BY GeneratedDate DESC`,
        [userId]
    )
    return rows;
}

export async function createNotification(userId:number,ReportId: string|null,title:string,content:string) :Promise<NotificationRow>{
    if (!Number.isInteger(userId)||userId<=0){throw new Error("Invalid User ID")}
    if (!title.trim()||!content.trim()){throw new Error("Must have a title and content")}
    
    const [result] = await pool.execute<ResultSetHeader>(
        `INSERT INTO notification(NotificationID, RecieverID, ReportID, Title, Content, Status, GeneratedDate)
        VALUES(?,?,?,?,?,CURRENT_DATE())`,[userId,ReportId,title.trim(),content.trim(),"UNREAD"]
        
    )

    const [rows] = await pool.execute<NotificationRow[]> (
        `SELECT * FROM notification WHERE NotificationID = ?`,
        [result.insertId]
    )
    return rows[0];
}