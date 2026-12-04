// /api/groups/[groupId]/supervisor
// PUT: assign, replace or remove a group's supervisor

import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, handleRouteError } from "../../../../../backend/team_project_management/routeHelpers";
import { assignSupervisor } from "../../../../../backend/team_project_management/groupService";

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
        const isValidSupervisorId =
            body.supervisorId === null ||
            (typeof body.supervisorId === "number" && Number.isInteger(body.supervisorId));

        if (!isValidSupervisorId) {
            return NextResponse.json({ error: "Invalid supervisor id" }, { status: 400 });
        }

        await assignSupervisor(user, id, body.supervisorId);
        return NextResponse.json({ success: true });
    } catch (err) {
        return handleRouteError(err);
    }
}
