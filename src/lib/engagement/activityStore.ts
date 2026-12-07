export type DailyActivity = {
  studentId: number;
  groupId: number;
  date: string;
  commitCount: number;
  loggedIn: boolean;
};

export interface ActivityStore {
  saveDaily(row: DailyActivity): Promise<void>;
  findByGroup(groupId: number, from: string, to: string): Promise<DailyActivity[]>;
  markLogin(studentId: number, groupId: number, date: string, loggedIn: boolean): Promise<void>;
}