import { ActivityCollector } from "../src/lib/engagement/activityCollector";
import { ActivityRepository } from "../src/lib/engagement/activityRepository";
import { MockAdapter } from "../src/lib/engagement/adapters/mockAdapter";
import { StubLoginProvider } from "../src/lib/engagement/providers/stubLoginProvider";

const group = {
  groupId: 3,
  repoOwner: "Scrum-11",
  repoName: "ASE-GROUP-11-MAIN",
  members: [
    { studentId: 12, githubUsername: "sam-patel" },
    { studentId: 15, githubUsername: "amira-khan" },
  ],
};

describe("Daily login collection", () => {
  it("marks a day as logged in when the student logged in (AC-S5-02.1)", async () => {
    const repo = new ActivityRepository();
    const logins = new StubLoginProvider([{ studentId: 12, loginAt: "2026-11-03T09:14:00Z" }]);
    const collector = new ActivityCollector(new MockAdapter([]), repo, logins);

    await collector.collectLoginsForGroup(group, "2026-11-03");
    const rows = await repo.findByGroup(3, "2026-11-03", "2026-11-03");

    expect(rows.find((r) => r.studentId === 12)?.loggedIn).toBe(true);
  });

  it("marks a day as not logged in when the student did not log in (AC-S5-02.2)", async () => {
    const repo = new ActivityRepository();
    const logins = new StubLoginProvider([{ studentId: 12, loginAt: "2026-11-03T09:14:00Z" }]);
    const collector = new ActivityCollector(new MockAdapter([]), repo, logins);

    await collector.collectLoginsForGroup(group, "2026-11-03");
    const rows = await repo.findByGroup(3, "2026-11-03", "2026-11-03");

    expect(rows.find((r) => r.studentId === 15)?.loggedIn).toBe(false);
  });

  it("saves only one record when a student logs in several times (AC-S5-02.3)", async () => {
    const repo = new ActivityRepository();
    const logins = new StubLoginProvider([
      { studentId: 12, loginAt: "2026-11-03T09:00:00Z" },
      { studentId: 12, loginAt: "2026-11-03T13:30:00Z" },
      { studentId: 12, loginAt: "2026-11-03T18:45:00Z" },
    ]);
    const collector = new ActivityCollector(new MockAdapter([]), repo, logins);

    await collector.collectLoginsForGroup(group, "2026-11-03");
    const rows = await repo.findByGroup(3, "2026-11-03", "2026-11-03");

    expect(rows.filter((r) => r.studentId === 12).length).toBe(1);
  });

  it("keeps the commit count when logins are recorded afterwards", async () => {
    const repo = new ActivityRepository();
    await repo.saveDaily({ studentId: 12, groupId: 3, date: "2026-11-03", commitCount: 4, loggedIn: false });

    const logins = new StubLoginProvider([{ studentId: 12, loginAt: "2026-11-03T09:00:00Z" }]);
    const collector = new ActivityCollector(new MockAdapter([]), repo, logins);

    await collector.collectLoginsForGroup(group, "2026-11-03");
    const rows = await repo.findByGroup(3, "2026-11-03", "2026-11-03");

    expect(rows[0].commitCount).toBe(4);
    expect(rows[0].loggedIn).toBe(true);
  });
});