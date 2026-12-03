export type DailyActivity = {
  studentId: number;
  groupId: number;
  date: string;
  commitCount: number;
  loggedIn: boolean;
};

export class ActivityRepository {
  private rows = new Map<string, DailyActivity>();

  private key(studentId: number, groupId: number, date: string): string {
    return `${studentId}-${groupId}-${date}`;
  }

  async saveDaily(row: DailyActivity): Promise<void> {
    this.rows.set(this.key(row.studentId, row.groupId, row.date), row);
  }
   async markLogin(studentId: number, groupId: number, date: string, loggedIn: boolean): Promise<void> {
    const k = this.key(studentId, groupId, date);
    const existing = this.rows.get(k);

    if (existing) {
      existing.loggedIn = loggedIn;
    } else {
      this.rows.set(k, { studentId, groupId, date, commitCount: 0, loggedIn });
    }
  }
  async findByGroup(groupId: number, from: string, to: string): Promise<DailyActivity[]> {
    return [...this.rows.values()]
      .filter((r) => r.groupId === groupId && r.date >= from && r.date <= to)
      .sort((a, b) => a.date.localeCompare(b.date));
  }
}