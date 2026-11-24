export type Role = "STUDENT" | "SUPERVISOR" | "MODULE_LEADER" | "ADMIN";

export type CurrentUser = {
  userId: number;
  role: Role;
  groupIds: number[];
};

export function canViewGroup(user: CurrentUser | null, groupId: number): boolean {
  if (!user) return false;

  if (user.role === "SUPERVISOR" || user.role === "MODULE_LEADER") {
    return user.groupIds.includes(groupId);
  }

  return false;
}