import pool from "../database";

import { ResultSetHeader, RowDataPacket } from "mysql2";

import {getGroupMembersIDsByGroupID,getGroupSupervisorIDFromGroupID,getEngagementRecords} from "./stubs";

import {convertToTypeScriptDate} from "@/utility/datetimeconverter"
import { randomBytes } from "crypto";

export async function verifySupervisorAccess(supervisorId:number,groupId:number):Promise<boolean>
{
    const groupSupervisorId = await getGroupSupervisorIDFromGroupID(groupId)
    return groupSupervisorId ===supervisorId;
}

export default async function generateReport(supervisorId:number,studentId:number,groupId:number,startDateString:string,endDateString:string)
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
    const records = await getEngagementRecords({groupId,studentId,startDate:startDateString,endDate:startDateString})
    function returnRecords(type:String)
    {
        return records.filter(r => r.activityDate === type).length;
    }
    const GITHUB_COMMIT = returnRecords("GITHUB_COMMIT")
    const LOGIN = returnRecords("LOGIN")
    const TRELLO_CARD = returnRecords("TRELLO_CARD")

    const generateReportId = randomBytes(15).toString("hex");
    const date = new Date().toISOString().slice(0,10)

    //TODO SAVE
}