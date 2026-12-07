import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, handleRouteError } from "../../../backend/team_project_management/routeHelpers";
import { getMyGroups } from "../../../backend/team_project_management/groupService";

export async function GET(request: NextRequest) {
    try {
        const user = await getSessionUser(request);
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const groups = await getMyGroups(user);
        return NextResponse.json(groups);
    } catch (err) {
        return handleRouteError(err);
    }
}
