// /api/groups/[groupId]/members
// GET: members with names | POST: add a student to a group

import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, handleRouteError } from "../../../../../backend/team_project_management/routeHelpers";
import { addStudentToGroup, listGroupMembers } from "../../../../../backend/team_project_management/groupService";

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

        const members = await listGroupMembers(user, id);
        return NextResponse.json(members);
    } catch (err) {
        return handleRouteError(err);
    }
}

export async function POST(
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
        if (typeof body.studentId !== "number" || !Number.isInteger(body.studentId)) {
            return NextResponse.json({ error: "Invalid student id" }, { status: 400 });
        }

        const memberId = await addStudentToGroup(user, id, body.studentId);
        return NextResponse.json({ memberId }, { status: 201 });
    } catch (err) {
        return handleRouteError(err);
    }
}
