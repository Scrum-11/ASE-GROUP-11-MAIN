import { CurrentUser } from "./access";

export function getCurrentUser(request: Request): CurrentUser | null {
  const header = request.headers.get("x-test-user");
  if (!header) return null;

  try {
    return JSON.parse(header) as CurrentUser;
  } catch {
    return null;
  }
} 