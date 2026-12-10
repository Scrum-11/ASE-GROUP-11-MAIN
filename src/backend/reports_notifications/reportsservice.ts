import pool from "../database";

import { ResultSetHeader, RowDataPacket } from "mysql2";

import {getGroupMembersIDsByGroupID,getGroupSupervisorIDFromGroupID,getGroupIDsSupervisedBy} from "@/backend/team_project_management/groupRepository";

import{getEngagementRecords} from "./stubs"

import {convertToTypeScriptDate} from "@/utility/datetimeconverter"
import { randomBytes } from "crypto";
import { promises } from "dns";


export async function verifySupervisorAccess(supervisorId:number,groupId:number):Promise<boolean>
{
    const supervisorIdFromGroupID = await getGroupSupervisorIDFromGroupID(groupId)
    console.log(`test ${supervisorId}`)
    if (supervisorIdFromGroupID==null){return false;}
    return await supervisorIdFromGroupID===supervisorId;
}
interface reportRow extends RowDataPacket{
    ReportID:string;
    SupervisorID:number;
    StudentID:number;
    GitubCommits:number;
    LogIns:number;
    TrelloActivity:number;
    GeneratedDate:string;
    DateStart:string;
    DateEnd:string;
    GroupID:number;

}

export async function generateReport(supervisorId:number,studentId:number,groupId:number,startDateString:string,endDateString:string)
{
    //check valid
    const doesSuperviseGroup = await verifySupervisorAccess(supervisorId,groupId);
    if (!doesSuperviseGroup){throw new Error("Not authorised")};
    //validate date
    const startDate = convertToTypeScriptDate(startDateString);
    const endDate = convertToTypeScriptDate(endDateString);
    endDate.setHours(23,59,59,999)
    if (isNaN(startDate.getTime())||isNaN(endDate.getTime())||startDate>endDate){throw new Error("Invalid date range")}

    //check group member
    const groupMembers = await getGroupMembersIDsByGroupID(groupId);
    if (!groupMembers.includes(studentId)){throw new Error("Student is not in selected group")};


    //generation
    const records = await getEngagementRecords({groupId,studentId,startDate:startDateString,endDate:endDateString})
    function returnRecords(type:string)
    {
        return records.filter(r => r.activityType === type).length;
    }
    const GITHUB_COMMIT = returnRecords("GITHUB_COMMIT")
    const LOGIN = returnRecords("LOGIN")
    const TRELLO_CARD = returnRecords("TRELLO_CARD")

    const generateReportId = randomBytes(15).toString("hex");
    const date = new Date().toISOString().slice(0,10)

    //TODO SAVE
    await pool.execute(
        `INSERT INTO report(ReportID,SupervisorID,StudentID,GithubCommits,LogIns,TrelloActivity,GeneratedDate,DateStart,DateEnd,GroupId)
        VALUES (?,?,?,?,?,?,?,?,?,?)`,
        [generateReportId,supervisorId,studentId,GITHUB_COMMIT,LOGIN,TRELLO_CARD,date,startDateString,endDateString,groupId]
    )
    return {reportId:generateReportId,supervisorId,studentId,githubCommits:GITHUB_COMMIT,logins:LOGIN,trelloActivity:TRELLO_CARD,date,startDateString,endDateString,groupId}
}
export async function getLatestGroupReports(supervisorId:number,groupId:number) {
     //check valid access
    const doesSuperviseGroup = await verifySupervisorAccess(supervisorId,groupId);
    if (!doesSuperviseGroup){throw new Error("Not authorised")};
    //validate group
    const groupMembers = await getGroupMembersIDsByGroupID(groupId);
    if (groupMembers.length===0){return[]};
    const [reports] = await pool.execute<reportRow[]>(
        `SELECT r.* FROM report r 
        WHERE r.StudentID IN(${groupMembers.map(()=>"?").join(",")})
        AND NOT EXISTS (
        SELECT 1 FROM report rNew
        WHERE rNew.StudentID = r.StudentID
        AND (rNew.GeneratedDate>r.GeneratedDate 
        OR(rNew.GeneratedDate=r.GeneratedDate
        AND rNew.ReportID>r.ReportID)))`
        ,groupMembers
    )
    return reports;
}

