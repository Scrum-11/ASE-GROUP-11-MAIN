// /api/projects/[projectId]
// GET: one project | PUT: edit a project | DELETE: delete a project

import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, handleRouteError } from "../../../../backend/team_project_management/routeHelpers";
import {
    getProjectForUser,
    editProject,
    removeProject
} from "../../../../backend/team_project_management/projectService";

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
        console.log("Logged-in user:", user);
        console.log("Project ID:", id);
        const project = await getProjectForUser(user, id);
        return NextResponse.json(project);
    } catch (err) {
        return handleRouteError(err);
    }
}

export async function PUT(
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
        const title = typeof body.title === "string" ? body.title : "";
        const description = typeof body.description === "string" ? body.description : null;

        await editProject(user, id, title, description);
        return NextResponse.json({ success: true });
    } catch (err) {
        return handleRouteError(err);
    }
}

export async function DELETE(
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

        await removeProject(user, id);
        return NextResponse.json({ success: true });
    } catch (err) {
        return handleRouteError(err);
    }
}
