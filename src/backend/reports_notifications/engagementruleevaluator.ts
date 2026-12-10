import { getAllEngagemnetThresholds } from "./engagementthresholdservice"
import { getGroupMembersIDsByGroupID } from "@/backend/team_project_management/groupRepository"
import { getEngagementRecords } from "./stubs"
import { generateReport } from "./reportsservice"
import { createNotification, hasExistingNotification } from "./notificationservice"
import { convertToTypeScriptDate } from "@/utility/datetimeconverter"
import pool from "../database";
import { RowDataPacket } from "mysql2"

export async function evaluateEngagementRules(): Promise<void> {
    const thresholds = await getAllEngagemnetThresholds();
    for (const threshold of thresholds) {
        const startDate = new Date(threshold.StartDate).toISOString().split("T")[0];
        const endDate = new Date(threshold.EndDate).toISOString().split("T")[0];
        const students = await getGroupMembersIDsByGroupID(threshold.GroupID)
        for (const studentId of students) {
            const records = await getEngagementRecords({ groupId: threshold.GroupID, studentId, startDate, endDate })
            function returnRecords(type: string) {
                return records.filter(r => r.activityType === type).length;
            }
            const GITHUB_COMMIT = returnRecords("GITHUB_COMMIT")
            const LOGIN = returnRecords("LOGIN")
            const TRELLO_CARD = returnRecords("TRELLO_CARD")

            const breachedActivities: string[] = [];
            //no rule breach
            if (!(GITHUB_COMMIT < threshold.GithubCommits || LOGIN < threshold.Logins || TRELLO_CARD < threshold.TrelloCards)) { continue; }
            //already got noti
            const alreadyNotified = await hasExistingNotification(threshold.SupervisorID, threshold.GroupID, studentId)
            if (alreadyNotified) { continue; }

            const report = await generateReport(threshold.SupervisorID, studentId, threshold.GroupID, startDate, endDate)
            let studentName = "A student"
            try {
                const [rows] = await pool.execute<RowDataPacket[]>(
                "SELECT FirstName,LastName FROM users WHERE UserID = ?",
                [studentId]);
                if (rows.length>0)
                {
                    studentName = `${rows[0].FirstName} ${rows[0].LastName}`
                }
            
            }
            catch(error){console.error("Failed to get student name")}
            await createNotification(threshold.SupervisorID, report.reportId, "Engagement Threshold Breached",
                `${studentName} has breached the engagement threshold you set, and has been flagged for underperformance. A report is attached for you to view.`)
        }
    }
    console.log("Engagement evaluation completed")
}
