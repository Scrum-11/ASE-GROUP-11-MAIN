import { SourceAdapter } from "./adapters/sourceAdapter";
import { ActivityStore } from "./activityStore";
import { LoginProvider } from "./providers/loginProvider";

export type GroupInfo = {
  groupId: number;
  repoOwner: string;
  repoName: string;
  members: { studentId: number; githubUsername: string }[];
};

export type CollectionResult = {
  status: "success" | "failed";
  commitsSaved: number;
  commitsFetched?: number;
  commitsUnattributed?: number;
  error?: string;
};

export class ActivityCollector {
  constructor(
    private adapter: SourceAdapter,
    private repository: ActivityStore,
    private loginProvider?: LoginProvider,
  ) {}

  async collectForGroup(group: GroupInfo, since: string): Promise<CollectionResult> {
    try {
      const commits = await this.adapter.getCommits(group.repoOwner, group.repoName, since);

      const counts = new Map<string, number>();
      let attributed = 0;

      for (const commit of commits) {
        const member = group.members.find((m) => m.githubUsername === commit.githubUsername);
        if (!member) continue;

        attributed++;
        const key = `${member.studentId}|${commit.date}`;
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }

      // Keep any login already recorded for these days: saveDaily writes the
      // whole row, so without this a commit collection would reset LoggedIn.
      const existing = await this.repository.findByGroup(group.groupId, since, "9999-12-31");
      const loginByKey = new Map<string, boolean>();
      for (const row of existing) {
        loginByKey.set(`${row.studentId}|${row.date}`, row.loggedIn);
      }

      for (const [key, commitCount] of counts) {
        const [studentId, date] = key.split("|");
        await this.repository.saveDaily({
          studentId: Number(studentId),
          groupId: group.groupId,
          date,
          commitCount,
          loggedIn: loginByKey.get(key) ?? false,
        });
      }

      return {
        status: "success",
        commitsSaved: attributed,
        commitsFetched: commits.length,
        commitsUnattributed: commits.length - attributed,
      };
    } catch (error) {
      return {
        status: "failed",
        commitsSaved: 0,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  async collectLoginsForGroup(group: GroupInfo, date: string): Promise<void> {
    if (!this.loginProvider) return;

    const logins = await this.loginProvider.getLogins(date);

    for (const member of group.members) {
      const didLogIn = logins.some((l) => l.studentId === member.studentId);
      await this.repository.markLogin(member.studentId, group.groupId, date, didLogIn);
    }
  }
}