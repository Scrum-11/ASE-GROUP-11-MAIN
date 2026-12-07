// /api/groups/[groupId]/links
// GET: a group's GitHub/Trello links (read by S5) | PUT: save a link

import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, handleRouteError } from "../../../../../backend/team_project_management/routeHelpers";
import { getLinks, saveLink } from "../../../../../backend/team_project_management/groupService";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ groupId: string }> }
) {
    try {
        const user = await getSessionUser(request);
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { groupId } = await params;
        const id = Number(groupId);
        if (!Number.isInteger(id)) {
            return NextResponse.json({ error: "Invalid group id" }, { status: 400 });
        }

        const links = await getLinks(id);
        return NextResponse.json(links);
    } catch (err) {
        return handleRouteError(err);
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ groupId: string }> }
) {
    try {
        const user = await getSessionUser(request);
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { groupId } = await params;
        const id = Number(groupId);
        if (!Number.isInteger(id)) {
            return NextResponse.json({ error: "Invalid group id" }, { status: 400 });
        }

        const body = await request.json();
        if (body.platform !== "GitHub" && body.platform !== "Trello") {
            return NextResponse.json({ error: "Platform must be GitHub or Trello" }, { status: 400 });
        }

        if (typeof body.url !== "string") {
            return NextResponse.json({ error: "URL must be a string" }, { status: 400 });
        }

        await saveLink(user, id, body.platform, body.url);
        return NextResponse.json({ success: true });
    } catch (err) {
        return handleRouteError(err);
    }
}
