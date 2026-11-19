import { ActivityRepository } from "../src/lib/engagement/activityRepository";
import { EngagementService } from "../src/lib/engagement/engagementService";

async function seed(repo: ActivityRepository) {
  await repo.saveDaily({ studentId: 12, groupId: 3, date: "2026-10-20", commitCount: 9, loggedIn: true });
  await repo.saveDaily({ studentId: 12, groupId: 3, date: "2026-11-03", commitCount: 3, loggedIn: true });
  await repo.saveDaily({ studentId: 12, groupId: 3, date: "2026-11-05", commitCount: 2, loggedIn: false });
  await repo.saveDaily({ studentId: 15, groupId: 3, date: "2026-11-03", commitCount: 1, loggedIn: true });
  await repo.saveDaily({ studentId: 99, groupId: 7, date: "2026-11-03", commitCount: 8, loggedIn: true });
}

describe("EngagementService", () => {
  it("returns only activity inside the chosen period (AC-S6-02.1)", async () => {
    const repo = new ActivityRepository();
    await seed(repo);
    const service = new EngagementService(repo);

    const result = await service.getGroupActivity(3, "commits", "2026-11-01", "2026-11-09");
    const sam = result.students.find((s) => s.studentId === 12);

    expect(sam?.total).toBe(5);
    expect(sam?.days.length).toBe(2);
  });

  it("returns data only for the requested group", async () => {
    const repo = new ActivityRepository();
    await seed(repo);
    const service = new EngagementService(repo);

    const result = await service.getGroupActivity(3, "commits", "2026-11-01", "2026-11-09");

    expect(result.students.find((s) => s.studentId === 99)).toBeUndefined();
    expect(result.students.length).toBe(2);
  });

  it("counts days logged in when the logins statistic is chosen (AC-S6-01.2)", async () => {
    const repo = new ActivityRepository();
    await seed(repo);
    const service = new EngagementService(repo);

    const result = await service.getGroupActivity(3, "logins", "2026-11-01", "2026-11-09");
    const sam = result.students.find((s) => s.studentId === 12);

    expect(sam?.total).toBe(1);
  });
});