import { NextRequest, NextResponse } from "next/server";
import { createNotification, getUsersNotifications, updateNotiStatus } from "@/backend/reports_notifications/notificationservice"

import { cookies } from "next/headers";
import { checkSessions } from "@/backend/authentication_authorisation/session";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { userId, ReportId, title, content } = body;
        if (!Number.isInteger(userId)) { return NextResponse.json({ error: "Invalid userId" }, { status: 400 }) }
        if (!userId || !ReportId || !title || !content) { return NextResponse.json({ error: "Required field is missing" }, { status: 400 }) }
        const notification = await createNotification(userId, ReportId ?? null, title, content);
        return NextResponse.json({ message: "Notification generated successfully", notification }, { status: 201 })
    }
    catch (error) {
        console.error("Notification generation error:", error);
        return NextResponse.json(
            { error: "Notification generation failed" },
            { status: 500 }
        );
    }
}
export async function GET(request: NextRequest) {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("sessionToken")?.value;

        if (!token) { return NextResponse.json({ error: "Unauthorised" }, { status: 401 }) };

        const user = await checkSessions(token);
        if (!user) { return NextResponse.json({ error: "Unauthorised" }, { status: 401 }) };

        const userId = Number(user.UserID)
        if (!Number.isInteger(userId)) { return NextResponse.json({ error: "Invalid userId" }, { status: 400 }) }

        const notifications = await getUsersNotifications(userId)
        return NextResponse.json({ notifications }, { status: 200 });
    }
    catch (error) {
        console.error("Notification fetching error:", error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : String(error) },
            { status: 500 }
        );
    }
}

export async function PATCH(request: NextRequest) {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("sessionToken")?.value;

        if (!token) { return NextResponse.json({ error: "Unauthorised" }, { status: 401 }) };

        const user = await checkSessions(token);
        if (!user) { return NextResponse.json({ error: "Unauthorised" }, { status: 401 }) };

        const userId = Number(user.UserID)
        if (!Number.isInteger(userId)) { return NextResponse.json({ error: "Invalid userId" }, { status: 400 }) }
        const body = await request.json();
        const { notificationId,status } = body;
        if (!Number.isInteger(notificationId)||notificationId<=0||!["PINNED","READ","UNREAD"].includes(status))
        {return NextResponse.json({ error: "Invalid data transfer" }, { status: 400 });}
        
        const updated = await updateNotiStatus(userId,notificationId,status)
        if (!updated){return NextResponse.json({ error: "Notification not found" }, { status: 404 });}
        return NextResponse.json({ message: "Update sucessfull" }, { status: 200 });
    }
    catch (error) {
        console.error("Notification updating error:", error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : String(error) },
            { status: 500 }
        );
    }
}
