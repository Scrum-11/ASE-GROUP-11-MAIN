import { SourceAdapter } from "./adapters/sourceAdapter";
import { ActivityRepository } from "./activityRepository";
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
  error?: string;
};

export class ActivityCollector {
  constructor(
    private adapter: SourceAdapter,
    private repository: ActivityRepository,
    private loginProvider?: LoginProvider,
  ) {}

  async collectForGroup(group: GroupInfo, since: string): Promise<CollectionResult> {
    try {
      const commits = await this.adapter.getCommits(group.repoOwner, group.repoName, since);

      const counts = new Map<string, number>();

      for (const commit of commits) {
        const member = group.members.find((m) => m.githubUsername === commit.githubUsername);
        if (!member) continue;

        const key = `${member.studentId}|${commit.date}`;
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }

      for (const [key, commitCount] of counts) {
        const [studentId, date] = key.split("|");
        await this.repository.saveDaily({
          studentId: Number(studentId),
          groupId: group.groupId,
          date,
          commitCount,
          loggedIn: false,
        });
      }

      return { status: "success", commitsSaved: commits.length };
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