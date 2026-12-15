import pool from "@/backend/database"

import { saveEngagementThreshold } from "@/backend/reports_notifications/engagementthresholdservice"
import { verifySupervisorAccess } from "@/backend/reports_notifications/reportsservice"

jest.mock("@/backend/database",()=>({
    __esModule:true, default:{execute:jest.fn()}
}))
jest.mock("@/backend/team_project_management/groupRepository",()=>({
    getGroupSupervisorIDFromGroupID: jest.fn().mockResolvedValue(7),
    getGroupMembersIDsByGroupID: jest.fn().mockResolvedValue([1,2,3]),
    getGroupIDsSupervisedBy: jest.fn().mockResolvedValue([5]),

}))
jest.mock("@/backend/reports_notifications/reportsservice",()=>({
    verifySupervisorAccess: jest.fn().mockResolvedValue(true),
}))

describe("Engagement threshold",()=>{
    test("T-S8-01", async ()=>{
        const savedThreshold = {EngagementThresholdID:"idlol123",GroupID:5,SupervisorID:7,GithubCommits:0,Logins:2,TrelloCards:0,StartDate:"2026-12-01",EndDate:"2026-12-07"};

        (pool.execute as jest.Mock).mockResolvedValueOnce([{affectedRows:1}]).mockResolvedValueOnce([[savedThreshold]]);
        const result = await saveEngagementThreshold(7,5,0,0,2,"2026-12-01","2026-12-07")
        expect(pool.execute).toHaveBeenCalledTimes(2);
        expect(result?.GroupID).toBe(5);
        expect(result?.SupervisorID).toBe(7);
        expect(result?.GithubCommits).toBe(0);
        expect(result?.Logins).toBe(2);
        expect(result?.TrelloCards).toBe(0);
    })
})