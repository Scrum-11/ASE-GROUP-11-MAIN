// /api/projects/[projectId]/people
// GET: students and lecturers the Module Leader can pick from

import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, handleRouteError } from "../../../../../backend/team_project_management/routeHelpers";
import { listPeopleForProject } from "../../../../../backend/team_project_management/groupService";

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

        const people = await listPeopleForProject(user, id);
        return NextResponse.json(people);
    } catch (err) {
        return handleRouteError(err);
    }
}
