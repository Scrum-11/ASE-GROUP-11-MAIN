// /api/projects/[projectId]/groups
// GET: list groups in a project | POST: create a group

import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, handleRouteError } from "../../../../../backend/team_project_management/routeHelpers";
import {
    listGroupsInProject,
    createGroupInProject
} from "../../../../../backend/team_project_management/groupService";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ projectId: string }> }
) {
    try {
        const user = await getSessionUser(request);
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { projectId } = await params;
        const id = Number(projectId);
        if (!Number.isInteger(id)) {
            return NextResponse.json({ error: "Invalid project id" }, { status: 400 });
        }

        const groups = await listGroupsInProject(user, id);
        return NextResponse.json(groups);
    } catch (err) {
        return handleRouteError(err);
    }
}

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ projectId: string }> }
) {
    try {
        const user = await getSessionUser(request);
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { projectId } = await params;
        const id = Number(projectId);
        if (!Number.isInteger(id)) {
            return NextResponse.json({ error: "Invalid project id" }, { status: 400 });
        }

        const body = await request.json();
        const groupName = typeof body.groupName === "string" ? body.groupName : "";

        const groupId = await createGroupInProject(user, id, groupName);
        return NextResponse.json({ groupId }, { status: 201 });
    } catch (err) {
        return handleRouteError(err);
    }
}
