import { report } from "process";
import pool from "../database";
import { ResultSetHeader, RowDataPacket } from "mysql2";

import { SendEmail } from "./email";

interface NotificationRow extends RowDataPacket{
    NotificationID :number;
    RecieverID :number;
    ReportID :string|null;
    GroupID :string|null;
    Title :string;
    Content :string;
    Status :string;
    GeneratedDate :string;
}

export async function getUsersNotifications(userId:number):Promise<NotificationRow[]> {
    if (!Number.isInteger(userId)||userId<=0){throw new Error("Invalid User ID")}
    //TODO VERIFY USER

    const [rows] = await pool.execute<NotificationRow[]> (
        `SELECT n.*, r.GroupID FROM notification n 
        LEFT JOIN report r ON n.ReportID =r.ReportID
         WHERE n.RecieverID = ? ORDER BY n.GeneratedDate DESC`,
        [userId]
    )
    return rows;
}

export async function createNotification(userId:number,ReportId: string|null,title:string,content:string) :Promise<NotificationRow>{
    if (!Number.isInteger(userId)){throw new Error("Invalid User ID")}
    if (!title.trim()||!content.trim()){throw new Error("Must have a title and content")}
    
    const [result] = await pool.execute<ResultSetHeader>(
        `INSERT INTO notification( RecieverID, ReportID, Title, Content, Status, GeneratedDate)
        VALUES(?,?,?,?,?,CURRENT_DATE())`,[userId,ReportId,title.trim(),content.trim(),"UNREAD"]
        
    )

    const [rows] = await pool.execute<NotificationRow[]> (
        `SELECT * FROM notification WHERE NotificationID = ?`,
        [result.insertId]
    )
    //sendemail
    try{
         const [emailRows] = await pool.execute<RowDataPacket[]>(
                "SELECT Email FROM users WHERE UserID = ?",
                [userId]);
                if (emailRows.length>0)
                {
                    await SendEmail(emailRows[0].Email,title.trim(),content.trim())
                }

    }
    catch(error){console.error("Email failed to send")}
    return rows[0];
}

type Status = "PINNED"|"READ"|"UNREAD"
export async function updateNotiStatus(userId:number,notificationId:null,status:string):Promise<boolean> {
    if (!Number.isInteger(userId)){throw new Error("Invalid User ID")}
    if (!Number.isInteger(notificationId)){throw new Error("Invalid notification ID")}

    const [result] = await pool.execute<ResultSetHeader>(
        `UPDATE notification SET Status = ? WHERE NotificationID =? AND RecieverID =?`
    ,[status,notificationId,userId])
    return result.affectedRows>0;
}
export async function hasExistingNotification(supervisorId:number,groupId:number,studentID:number):Promise<boolean> {
    const [rows] = await pool.execute<RowDataPacket[]>(`
        SELECT n.NotificationID FROM notification n INNER JOIN report r ON r.ReportID = n.ReportID
        WHERE n.RecieverID = ? and r.GroupID = ? AND r.StudentID = ? AND n.Status != 'READ' LIMIT 1`,[supervisorId,groupId,studentID])
    return rows.length>0;
}