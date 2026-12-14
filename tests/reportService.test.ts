import pool from "@/backend/database"
import { generateReport,engagementService } from "@/backend/reports_notifications/reportsservice"

jest.mock("@/backend/database",()=>({
    __esModule:true, default:{execute:jest.fn()}
}))

jest.mock("@/backend/team_project_management/groupRepository",()=>({
    getGroupSupervisorIDFromGroupID: jest.fn().mockResolvedValue(7),
    getGroupMembersIDsByGroupID: jest.fn().mockResolvedValue([1,2,3]),
}))

describe("Report generation",()=>{
    test("T-S7-01", async ()=>{
        const committotals = [4,3,6]
        const logintotals = [1,2,3]
        jest.spyOn(engagementService,"getGroupActivity").mockImplementation(async (groupId,statistic)=> ({
            groupId,statistic,from:"2026-12-01",to:"2026-12-07", students:[1,2,3].map((studentId,index)=>({
                studentId,total:statistic==="commits"?committotals[index]:logintotals[index],days:[]
            }))
        }));
        const reports =[]
        for (const studentId of [1,2,3]){
            const report = await generateReport(7,studentId,5,"2026-12-01","2026-12-07")
            reports.push(report)
        }
        for (const index of [0,1,2]){
            expect(reports[index].githubCommits).toBe(committotals[index]);
            expect(reports[index].logins).toBe(logintotals[index]);
            expect(reports[index].trelloActivity).toBe(0);

        }
        expect(pool.execute).toHaveBeenCalled();
        

    })

    test("T-S7-02", async ()=>{
        jest.spyOn(engagementService,"getGroupActivity").mockImplementation(async (groupId,statistic)=> ({
            groupId,statistic,from:"2026-12-01",to:"2026-12-07", students:[{studentId:1,total:statistic==="commits"?4:1,days:[]}]
        }));
        const report = await generateReport(7,1,5,"2026-12-01","2026-12-07")
        expect(report.githubCommits).toBe(4);
        expect(report.logins).toBe(1);
        expect(report.trelloActivity).toBe(0);
        expect(pool.execute).toHaveBeenCalled();
    })
})