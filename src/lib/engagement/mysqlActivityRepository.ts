import pool from "@/backend/database";
import { ActivityStore, DailyActivity } from "./activityStore";
import type { RowDataPacket } from "mysql2";

export class MySqlActivityRepository implements ActivityStore {
  async saveDaily(row: DailyActivity): Promise<void> {
    await pool.execute(
      `INSERT INTO dailyactivity
         (StudentID, GroupID, ActivityDate, CommitCount, LoggedIn, Source)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         CommitCount = VALUES(CommitCount),
         LoggedIn    = VALUES(LoggedIn),
         Source      = VALUES(Source),
         CollectedAt = CURRENT_TIMESTAMP`,
      [row.studentId, row.groupId, row.date, row.commitCount, row.loggedIn ? 1 : 0, "github"],
    );
  }

  async markLogin(studentId: number, groupId: number, date: string, loggedIn: boolean): Promise<void> {
    await pool.execute(
      `INSERT INTO dailyactivity
         (StudentID, GroupID, ActivityDate, CommitCount, LoggedIn)
       VALUES (?, ?, ?, 0, ?)
       ON DUPLICATE KEY UPDATE LoggedIn = VALUES(LoggedIn)`,
      [studentId, groupId, date, loggedIn ? 1 : 0],
    );
  }

  async findByGroup(groupId: number, from: string, to: string): Promise<DailyActivity[]> {
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT StudentID,
              GroupID,
              DATE_FORMAT(ActivityDate, '%Y-%m-%d') AS ActivityDate,
              CommitCount,
              LoggedIn
         FROM dailyactivity
        WHERE GroupID = ? AND ActivityDate BETWEEN ? AND ?
        ORDER BY StudentID, ActivityDate`,
      [groupId, from, to],
    );

    return rows.map((r) => ({
      studentId: r.StudentID,
      groupId: r.GroupID,
      date: r.ActivityDate,
      commitCount: r.CommitCount,
      loggedIn: r.LoggedIn === 1,
    }));
  }
}