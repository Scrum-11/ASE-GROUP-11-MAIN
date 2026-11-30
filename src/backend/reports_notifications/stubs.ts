//groups

import { table } from "console";

export interface Group {
    groupId: number;
    groupName: string;
    supervisorId: number;
}
export interface GroupMember {
    groupId: number;
    studentId: number;
}
export interface Student {
    UserID: number;
    FirstName: string;
    LastName: string;
    Email: string;
}

const mockGroups: Group[] = [
    {
        groupId: 1,
        groupName: "Software Engineering Group 1",
        supervisorId: 10
    }
];

const mockGroupMembers: GroupMember[] = [
    { groupId: 1, studentId: 1 },
    { groupId: 1, studentId: 2 },
    { groupId: 1, studentId: 3 },
]; 
export async function getGroupSupervisorIDFromGroupID(groupId:number): Promise<number | null> {
    const group = mockGroups.find(g => g.groupId === groupId);
    return group ? group.supervisorId : null;
}
export async function getGroupMembersIDsByGroupID(groupId:number)
{
    return mockGroupMembers.filter(gm=> gm.groupId === groupId).map(gm=>gm.studentId)
}


//engagement record
export type ActivityType =
    | "GITHUB_COMMIT"
    | "LOGIN"
    | "TRELLO_CARD";

export interface EngagementRecord {
    projectId: number;
    groupId: number;
    studentId: number;
    activityType: ActivityType;
    activityDate: string;
}

export interface EngagementQuery {
    groupId: number;
    studentId?: number;
    startDate: string;
    endDate: string;
}


const mockEngagementRecords: EngagementRecord[] = [
    // STUDENT 1 - High engagement

    { projectId: 1, groupId: 1, studentId: 1, activityType: "GITHUB_COMMIT", activityDate: "2026-11-01" },
    { projectId: 1, groupId: 1, studentId: 1, activityType: "GITHUB_COMMIT", activityDate: "2026-11-03" },
    { projectId: 1, groupId: 1, studentId: 1, activityType: "GITHUB_COMMIT", activityDate: "2026-11-05" },
    { projectId: 1, groupId: 1, studentId: 1, activityType: "GITHUB_COMMIT", activityDate: "2026-11-07" },
    { projectId: 1, groupId: 1, studentId: 1, activityType: "GITHUB_COMMIT", activityDate: "2026-11-09" },
    { projectId: 1, groupId: 1, studentId: 1, activityType: "GITHUB_COMMIT", activityDate: "2026-11-11" },
    { projectId: 1, groupId: 1, studentId: 1, activityType: "GITHUB_COMMIT", activityDate: "2026-11-13" },
    { projectId: 1, groupId: 1, studentId: 1, activityType: "GITHUB_COMMIT", activityDate: "2026-11-15" },
    { projectId: 1, groupId: 1, studentId: 1, activityType: "GITHUB_COMMIT", activityDate: "2026-11-17" },
    { projectId: 1, groupId: 1, studentId: 1, activityType: "GITHUB_COMMIT", activityDate: "2026-11-19" },

    { projectId: 1, groupId: 1, studentId: 1, activityType: "LOGIN", activityDate: "2026-11-02" },
    { projectId: 1, groupId: 1, studentId: 1, activityType: "LOGIN", activityDate: "2026-11-05" },
    { projectId: 1, groupId: 1, studentId: 1, activityType: "LOGIN", activityDate: "2026-11-08" },
    { projectId: 1, groupId: 1, studentId: 1, activityType: "LOGIN", activityDate: "2026-11-11" },
    { projectId: 1, groupId: 1, studentId: 1, activityType: "LOGIN", activityDate: "2026-11-14" },
    { projectId: 1, groupId: 1, studentId: 1, activityType: "LOGIN", activityDate: "2026-11-17" },
    { projectId: 1, groupId: 1, studentId: 1, activityType: "LOGIN", activityDate: "2026-11-20" },
    { projectId: 1, groupId: 1, studentId: 1, activityType: "LOGIN", activityDate: "2026-11-23" },

    { projectId: 1, groupId: 1, studentId: 1, activityType: "TRELLO_CARD", activityDate: "2026-11-04" },
    { projectId: 1, groupId: 1, studentId: 1, activityType: "TRELLO_CARD", activityDate: "2026-11-08" },
    { projectId: 1, groupId: 1, studentId: 1, activityType: "TRELLO_CARD", activityDate: "2026-11-12" },
    { projectId: 1, groupId: 1, studentId: 1, activityType: "TRELLO_CARD", activityDate: "2026-11-16" },
    { projectId: 1, groupId: 1, studentId: 1, activityType: "TRELLO_CARD", activityDate: "2026-11-20" },

    // STUDENT 2 - Moderate engagement

    { projectId: 1, groupId: 1, studentId: 2, activityType: "GITHUB_COMMIT", activityDate: "2026-11-03" },
    { projectId: 1, groupId: 1, studentId: 2, activityType: "GITHUB_COMMIT", activityDate: "2026-11-08" },
    { projectId: 1, groupId: 1, studentId: 2, activityType: "GITHUB_COMMIT", activityDate: "2026-11-13" },
    { projectId: 1, groupId: 1, studentId: 2, activityType: "GITHUB_COMMIT", activityDate: "2026-11-18" },
    { projectId: 1, groupId: 1, studentId: 2, activityType: "GITHUB_COMMIT", activityDate: "2026-11-23" },

    { projectId: 1, groupId: 1, studentId: 2, activityType: "LOGIN", activityDate: "2026-11-05" },
    { projectId: 1, groupId: 1, studentId: 2, activityType: "LOGIN", activityDate: "2026-11-11" },
    { projectId: 1, groupId: 1, studentId: 2, activityType: "LOGIN", activityDate: "2026-11-17" },
    { projectId: 1, groupId: 1, studentId: 2, activityType: "LOGIN", activityDate: "2026-11-23" },

    { projectId: 1, groupId: 1, studentId: 2, activityType: "TRELLO_CARD", activityDate: "2026-11-10" },
    { projectId: 1, groupId: 1, studentId: 2, activityType: "TRELLO_CARD", activityDate: "2026-11-20" },

    // STUDENT 3 - Low engagement

    { projectId: 1, groupId: 1, studentId: 3, activityType: "GITHUB_COMMIT", activityDate: "2026-11-05" },
    { projectId: 1, groupId: 1, studentId: 3, activityType: "GITHUB_COMMIT", activityDate: "2026-11-20" },

    { projectId: 1, groupId: 1, studentId: 3, activityType: "LOGIN", activityDate: "2026-11-08" },
    { projectId: 1, groupId: 1, studentId: 3, activityType: "LOGIN", activityDate: "2026-11-23" }
];

export async function getEngagementRecords(
        query: EngagementQuery
    ): Promise<EngagementRecord[]> {
          return mockEngagementRecords.filter(record => {

            const matchesGroup =
                record.groupId === query.groupId;

            const matchesStudent =
                query.studentId === undefined ||
                record.studentId === query.studentId;

            const matchesDate =
                record.activityDate >= query.startDate &&
                record.activityDate <= query.endDate;

            return matchesGroup && matchesStudent && matchesDate;
        })
    
}