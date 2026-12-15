import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { checkSessions } from "./session";

export async function checkStudentAccess() {
    const cookieStore = await cookies();
    const token = cookieStore.get("sessionToken")?.value;

    if (!token) redirect("/authentication/login");

    const user = await checkSessions(token);

    if (!user) redirect("/authentication/login");

    if (user.RoleID === 1) redirect("/dashboard");

    return user;
}