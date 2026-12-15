import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { checkSessions } from "@/backend/authentication_authorisation/session";

export async function GET() {
    const cookieStore = await cookies();
    const token = cookieStore.get("sessionToken")?.value;

    if (!token) {
        return NextResponse.json({ redirect: "/authentication/login" });
    }

    const user = await checkSessions(token);

    if (!user) {
        return NextResponse.json({ redirect: "/authentication/login" });
    }

    if (user.RoleID === 1) {
        return NextResponse.json({ redirect: "/" });
    }

    return NextResponse.json({ allowed: true });
}