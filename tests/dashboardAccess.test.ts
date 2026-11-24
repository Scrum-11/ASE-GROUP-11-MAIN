import { canViewGroup } from "../src/lib/engagement/access";

describe("Dashboard access rules (US-S6-04)", () => {
  it("allows a supervisor to view a group they are assigned to (AC-S6-04.1)", () => {
    const user = { userId: 7, role: "SUPERVISOR" as const, groupIds: [3, 5] };
    expect(canViewGroup(user, 3)).toBe(true);
  });

  it("blocks a supervisor from a group they are not assigned to (AC-S6-04.2)", () => {
    const user = { userId: 7, role: "SUPERVISOR" as const, groupIds: [3, 5] };
    expect(canViewGroup(user, 9)).toBe(false);
  });

  it("blocks a user who is not logged in (AC-S6-04.3)", () => {
    expect(canViewGroup(null, 3)).toBe(false);
  });

  it("blocks an administrator from viewing student engagement data", () => {
    const user = { userId: 1, role: "ADMIN" as const, groupIds: [] };
    expect(canViewGroup(user, 3)).toBe(false);
  });

  it("allows a module leader to view groups in their module", () => {
    const user = { userId: 2, role: "MODULE_LEADER" as const, groupIds: [3] };
    expect(canViewGroup(user, 3)).toBe(true);
  });
});