import { NextRequest, NextResponse } from "next/server";
import { saveEngagementThreshold, getEngagementThreshold } from "@/backend/reports_notifications/engagementthresholdservice"
import { cookies } from "next/headers";
import { checkSessions } from "@/backend/authentication_authorisation/session";

export async function GET(request: NextRequest) {
    try {
        const groupId = Number(request.nextUrl.searchParams.get("groupId"))
        if (!Number.isInteger(groupId) || groupId <= 0) { return NextResponse.json({ error: "Invalid groupId" }, { status: 400 }) }
        const cookieStore = await cookies();
        const token = cookieStore.get("sessionToken")?.value;

        if (!token) { return NextResponse.json({ error: "Unauthorised" }, { status: 401 }) };

        const user = await checkSessions(token);
        if (!user) { return NextResponse.json({ error: "Unauthorised" }, { status: 401 }) };

        const supervisorId = Number(user.UserID)
        if (!Number.isInteger(supervisorId)) { return NextResponse.json({ error: "Invalid supervisorId" }, { status: 400 }) }

        const threshold = await getEngagementThreshold(supervisorId, groupId)
        return NextResponse.json({ threshold }, { status: 200 });
    }
    catch (error) {
        console.error("Threshold fetching error:", error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : String(error) },
            { status: 500 }
        );
    }
}

export async function PUT(request: Request) {
    try {
        const body = await request.json();

        const { groupId, githubCommits, TrelloCards, logins, startDate, endDate } = body;
        if (!groupId || githubCommits === undefined || TrelloCards === undefined || logins === undefined || !startDate || !endDate) { return NextResponse.json({ error: "Required field is missing" }, { status: 400 }) }
        const cookieStore = await cookies();
        const token = cookieStore.get("sessionToken")?.value;

        if (!token) { return NextResponse.json({ error: "Unauthorised" }, { status: 401 }) };

        const user = await checkSessions(token);
        if (!user) { return NextResponse.json({ error: "Unauthorised" }, { status: 401 }) };

        const supervisorId = Number(user.UserID)
        if (!Number.isInteger(supervisorId)) { return NextResponse.json({ error: "Invalid supervisorId" }, { status: 400 }) }

        const threshold = await saveEngagementThreshold(supervisorId, Number(groupId), Number(githubCommits), Number(TrelloCards), Number(logins), startDate, endDate);
        return NextResponse.json({ threshold }, { status: 200 });
    }
    catch (error) {
        console.error("Threshold generation error:", error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : String(error) },
            { status: 500 }
        );
    }
}