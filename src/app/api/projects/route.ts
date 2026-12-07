// /api/projects
// GET: list my projects (Module Leader) | POST: create a project

import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, handleRouteError } from "../../../backend/team_project_management/routeHelpers";
import { createProjectForUser, getMyProjects } from "../../../backend/team_project_management/projectService";

export async function GET(request: NextRequest) {
    try {
        const user = await getSessionUser(request);
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const projects = await getMyProjects(user);
        return NextResponse.json(projects);
    } catch (err) {
        return handleRouteError(err);
    }
}

export async function POST(request: NextRequest) {
    try {
        const user = await getSessionUser(request);
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const title = typeof body.title === "string" ? body.title : "";
        const description = typeof body.description === "string" ? body.description : null;

        const projectId = await createProjectForUser(user, title, description);
        return NextResponse.json({ projectId }, { status: 201 });
    } catch (err) {
        return handleRouteError(err);
    }
}
