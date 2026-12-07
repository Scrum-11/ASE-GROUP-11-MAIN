// /api/projects/[projectId]/materials
// GET: list materials | POST: upload a PDF or DOCX

import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { getSessionUser, handleRouteError } from "../../../../../backend/team_project_management/routeHelpers";
import {
    getProjectForUser,
    listMaterials,
    uploadMaterial,
    validateMaterial
} from "../../../../../backend/team_project_management/projectService";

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

        const materials = await listMaterials(user, id);
        return NextResponse.json(materials);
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

        await getProjectForUser(user, id);

        const formData = await request.formData();
        const file = formData.get("file");
        if (!(file instanceof File)) {
            return NextResponse.json({ error: "File is required" }, { status: 400 });
        }

        const safeOriginalName = path.basename(file.name);
        validateMaterial(safeOriginalName, file.size);

        const storedFileName = `${Date.now()}-${safeOriginalName}`;
        const uploadDir = path.join(process.cwd(), "uploads", "projects", String(id));
        await mkdir(uploadDir, { recursive: true });

        const diskPath = path.join(uploadDir, storedFileName);
        const buffer = Buffer.from(await file.arrayBuffer());
        await writeFile(diskPath, buffer);

        const dbFilePath = `uploads/projects/${id}/${storedFileName}`;
        const materialId = await uploadMaterial(
            user,
            id,
            safeOriginalName,
            file.size,
            dbFilePath
        );

        return NextResponse.json({ materialId }, { status: 201 });
    } catch (err) {
        return handleRouteError(err);
    }
}
