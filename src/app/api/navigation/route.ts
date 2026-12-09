import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, handleRouteError } from "../../../backend/team_project_management/routeHelpers";
import {
    STUDENT_ROLE_ID,
    MODULE_LEADER_ROLE_ID
} from "../../../backend/team_project_management/groupService";

export async function GET(request: NextRequest) {
    try {
        const user = await getSessionUser(request);
        if (!user) {
            return NextResponse.json(
                { canManageProjects: false, canViewMyGroup: false },
                { status: 200 }
            );
        }

        return NextResponse.json({
            canManageProjects: user.RoleID === MODULE_LEADER_ROLE_ID,
            canViewMyGroup: user.RoleID === STUDENT_ROLE_ID
        });
    } catch (err) {
        return handleRouteError(err);
    }
}
