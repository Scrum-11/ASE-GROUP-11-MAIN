import pool from "../database";

import { ResultSetHeader, RowDataPacket } from "mysql2";

import {getGroupMembersIDsByGroupID,getGroupSupervisorIDFromGroupID,getGroupIDsSupervisedBy} from "@/backend/team_project_management/groupRepository";

import{verifySupervisorAccess} from "./reportsservice"
import{getEngagementRecords} from "./stubs"
import {convertToTypeScriptDate} from "@/utility/datetimeconverter"

import { randomBytes } from "crypto";
import { error } from "console";

export interface EngagementThreshold {
    EngagementThresholdID: string;
    GroupID: number;
    SupervisorID: number;
    GithubCommits: number;
    TrelloCards: number;
    Logins: number;
    StartDate: string;
    EndDate: string;
}

interface EngagementThresholdRow extends RowDataPacket, EngagementThreshold { }

export async function getEngagementThreshold(supervisorId: number, groupId: number): Promise<EngagementThresholdRow | null> {
    const doesSuperviseGroup = await verifySupervisorAccess(supervisorId,groupId);
    if (!doesSuperviseGroup) { throw new Error("Not authorised") }

    const [rows] = await pool.execute<EngagementThresholdRow[]>(
        `SELECT * FROM engagementthreshold WHERE GROUPID = ?`, [groupId]
    );
    return rows[0] ?? null
}

export async function saveEngagementThreshold(supervisorId: number, groupId: number, githubCommits: number, TrelloCards: number, logins: number, startDateString: string, endDateString: string) {
    const groupSupervisorId = await getGroupSupervisorIDFromGroupID(groupId)
    //validation
   const doesSuperviseGroup = await verifySupervisorAccess(supervisorId,groupId);
    if (!doesSuperviseGroup) { throw new Error("Not authorised") }
    if (!Number.isInteger(githubCommits) || githubCommits < 0 || !Number.isInteger(TrelloCards) || TrelloCards < 0 || !Number.isInteger(logins) || logins < 0) { throw new Error("Invalid activity thresholds") }
    const startDate = convertToTypeScriptDate(startDateString);
    const endDate = convertToTypeScriptDate(endDateString);
    endDate.setHours(23, 59, 59, 999)
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime()) || startDate > endDate) { throw new Error("Invalid date range") }

    const id = randomBytes(15).toString("hex");
    await pool.execute(`
            INSERT INTO engagementthreshold(EngagementThresholdID, GroupID, SupervisorID, GithubCommits, TrelloCards, Logins, StartDate, EndDate) 
            VALUES(?,?,?,?,?,?,?,?) 
            ON DUPLICATE KEY UPDATE
            GithubCommits = VALUES(GithubCommits),
            TrelloCards = VALUES(TrelloCards),
            Logins = VALUES(Logins),
            StartDate = VALUES(StartDate),
            EndDate = VALUES(EndDate)`
        ,[id,groupId,supervisorId,githubCommits,TrelloCards,logins,startDate,endDate])
    return getEngagementThreshold(supervisorId,groupId);
}

export async function getAllEngagemnetThresholds():Promise<EngagementThresholdRow[]> {
    const [rows] = await pool.execute<EngagementThresholdRow[]>(`SELECT * FROM engagementthreshold`);
    return rows;
}