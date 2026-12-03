import { ActivityRepository } from "./activityRepository";

export type Statistic = "commits" | "logins";

export type DayValue = {
  date: string;
  value: number;
};

export type StudentSeries = {
  studentId: number;
  total: number;
  days: DayValue[];
};

export type GroupActivity = {
  groupId: number;
  statistic: Statistic;
  from: string;
  to: string;
  students: StudentSeries[];
};

export class EngagementService {
  constructor(private repository: ActivityRepository) {}

  async getGroupActivity(
    groupId: number,
    statistic: Statistic,
    from: string,
    to: string,
  ): Promise<GroupActivity> {
    const rows = await this.repository.findByGroup(groupId, from, to);

    const byStudent = new Map<number, DayValue[]>();

    for (const row of rows) {
      const value = statistic === "commits" ? row.commitCount : row.loggedIn ? 1 : 0;
      const days = byStudent.get(row.studentId) ?? [];
      days.push({ date: row.date, value });
      byStudent.set(row.studentId, days);
    }

    const students: StudentSeries[] = [...byStudent.entries()]
      .map(([studentId, days]) => ({
        studentId,
        total: days.reduce((sum, d) => sum + d.value, 0),
        days,
      }))
      .sort((a, b) => a.studentId - b.studentId);

    return { groupId, statistic, from, to, students };
  }
}