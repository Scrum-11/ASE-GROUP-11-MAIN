export type LoginRecord = {
  studentId: number;
  loginAt: string;
};

export interface LoginProvider {
  getLogins(date: string): Promise<LoginRecord[]>;
}