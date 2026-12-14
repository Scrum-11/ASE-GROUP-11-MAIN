import { cookies } from "next/headers";
import { CurrentUser, Role } from "./access";
import { checkSessions } from "@/backend/authentication_authorisation/session";

// The team's roles table stores display names, not the codes this slice uses.
// Lecturer is the role that supervises a group, so it maps to SUPERVISOR.
const ROLE_BY_ID: Record<number, Role> = {
  1: "STUDENT",
  2: "SUPERVISOR",
  3: "MODULE_LEADER",
  4: "ADMIN",
};

// There is no table linking a supervisor to the groups they supervise:
// getGroupSupervisorIDFromGroupID queries projectgroups, which is not in the
// schema yet. Until it exists, a supervisor or module leader can see the
// group this build demonstrates. This is a placeholder, not a design.
const SUPERVISABLE_GROUP_IDS = [3];

export async function getCurrentUser(request: Request): Promise<CurrentUser | null> {
  // Test seam. Outside development this is ignored, because anyone who could
  // send this header could read any group's data without signing in.
  if (process.env.NODE_ENV !== "production") {
    const header = request.headers.get("x-test-user");
    if (header) {
      try {
        return JSON.parse(header) as CurrentUser;
      } catch {
        return null;
      }
    }
  }

  let token: string | undefined;
  try {
    const cookieStore = await cookies();
    token = cookieStore.get("sessionToken")?.value;
  } catch {
    // cookies() is only available inside a request. In unit tests it is not.
    return null;
  }
  if (!token) return null;

  const user = await checkSessions(token);
  if (!user) return null;

  const role = ROLE_BY_ID[user.RoleID];
  if (!role) return null;

  return {
    userId: user.UserID,
    role,
    groupIds: role === "STUDENT" ? [] : SUPERVISABLE_GROUP_IDS,
  };
}