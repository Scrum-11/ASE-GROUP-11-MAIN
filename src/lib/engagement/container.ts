import { ActivityRepository } from "./activityRepository";
import { MySqlActivityRepository } from "./mysqlActivityRepository";
import { EngagementService } from "./engagementService";
import { ActivityStore } from "./activityStore";
import { ActivityCollector } from "./activityCollector";
import { GitHubAdapter } from "./adapters/githubAdapter";
import { MockAdapter } from "./adapters/mockAdapter";
import { SourceAdapter } from "./adapters/sourceAdapter";

const useDatabase = process.env.USE_DB === "true";
const useGitHub = process.env.USE_GITHUB === "true";

export const activityRepository: ActivityStore = useDatabase
  ? new MySqlActivityRepository()
  : new ActivityRepository();

export const engagementService = new EngagementService(activityRepository);

const sourceAdapter: SourceAdapter = useGitHub
  ? new GitHubAdapter()
  : new MockAdapter([]);

export const activityCollector = new ActivityCollector(sourceAdapter, activityRepository);

let seeded = false;

export async function seedDemoData(): Promise<void> {
  if (useDatabase || seeded) return;
  seeded = true;
  const days = ["2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06", "2026-11-07"];
  const demo = [
    { studentId: 12, commits: [2, 1, 0, 3, 2], logins: [true, true, false, true, true] },
    { studentId: 15, commits: [1, 0, 1, 1, 0], logins: [true, false, true, true, false] },
    { studentId: 18, commits: [0, 0, 0, 0, 0], logins: [false, false, false, false, false] },
  ];
  for (const student of demo) {
    for (let i = 0; i < days.length; i++) {
      await activityRepository.saveDaily({
        studentId: student.studentId, groupId: 3, date: days[i],
        commitCount: student.commits[i], loggedIn: student.logins[i],
      });
    }
  }
}