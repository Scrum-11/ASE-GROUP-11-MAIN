import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { checkSessions } from "@/backend/authentication_authorisation/session";


export async function GET() {

    const cookieStore = await cookies();
    const token = cookieStore.get("sessionToken")?.value;

    if (!token) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
    }

    const user = await checkSessions(token);

    if (!user) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
    }

    return NextResponse.json({
        success: true,
        ID:user.UserID,
        FirstName: user.FirstName,
        LastName: user.LastName,
    });
}