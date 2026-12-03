import { ActivityCollector } from "../src/lib/engagement/activityCollector";
import { ActivityRepository } from "../src/lib/engagement/activityRepository";
import { MockAdapter } from "../src/lib/engagement/adapters/mockAdapter";

const group = {
  groupId: 3,
  repoOwner: "Scrum-11",
  repoName: "ASE-GROUP-11-MAIN",
  members: [
    { studentId: 12, githubUsername: "sam-patel" },
    { studentId: 15, githubUsername: "amira-khan" },
  ],
};

describe("ActivityCollector", () => {
  it("saves one row per student per day with the right commit count (AC-S5-01.1)", async () => {
    const adapter = new MockAdapter([
      { githubUsername: "sam-patel", date: "2026-11-03", sha: "a1" },
      { githubUsername: "sam-patel", date: "2026-11-03", sha: "a2" },
      { githubUsername: "sam-patel", date: "2026-11-03", sha: "a3" },
      { githubUsername: "amira-khan", date: "2026-11-03", sha: "b1" },
    ]);
    const repo = new ActivityRepository();
    const collector = new ActivityCollector(adapter, repo);

    await collector.collectForGroup(group, "2026-11-01");
    const rows = await repo.findByGroup(3, "2026-11-01", "2026-11-30");

    expect(rows.length).toBe(2);
    expect(rows.find((r) => r.studentId === 12)?.commitCount).toBe(3);
    expect(rows.find((r) => r.studentId === 15)?.commitCount).toBe(1);
  });

  it("ignores commits from authors who are not group members (AC-S5-01.4)", async () => {
    const adapter = new MockAdapter([
      { githubUsername: "someone-else", date: "2026-11-03", sha: "x1" },
    ]);
    const repo = new ActivityRepository();
    const collector = new ActivityCollector(adapter, repo);

    await collector.collectForGroup(group, "2026-11-01");
    const rows = await repo.findByGroup(3, "2026-11-01", "2026-11-30");

    expect(rows.length).toBe(0);
  });

  it("keeps existing data and reports failure when GitHub is down (AC-S5-01.3)", async () => {
    const repo = new ActivityRepository();
    await repo.saveDaily({ studentId: 12, groupId: 3, date: "2026-11-01", commitCount: 5, loggedIn: true });

    const adapter = new MockAdapter([], true);
    const collector = new ActivityCollector(adapter, repo);

    const result = await collector.collectForGroup(group, "2026-11-01");
    const rows = await repo.findByGroup(3, "2026-11-01", "2026-11-30");

    expect(result.status).toBe("failed");
    expect(rows.length).toBe(1);
    expect(rows[0].commitCount).toBe(5);
  });
});