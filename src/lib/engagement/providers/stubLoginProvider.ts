import { LoginProvider, LoginRecord } from "./loginProvider";

export class StubLoginProvider implements LoginProvider {
  constructor(private records: LoginRecord[]) {}

  async getLogins(date: string): Promise<LoginRecord[]> {
    return this.records.filter((r) => r.loginAt.startsWith(date));
  }
}