import { ActivityRepository } from "../src/lib/engagement/activityRepository";

describe("ActivityRepository", () => {
  it("does not save the same student, group and date twice (AC-S5-01.2)", async () => {
    const repo = new ActivityRepository();

    await repo.saveDaily({ studentId: 12, groupId: 3, date: "2026-11-03", commitCount: 3, loggedIn: true });
    await repo.saveDaily({ studentId: 12, groupId: 3, date: "2026-11-03", commitCount: 3, loggedIn: true });

    const rows = await repo.findByGroup(3, "2026-11-01", "2026-11-30");

    expect(rows.length).toBe(1);
    expect(rows[0].commitCount).toBe(3);
  });
});