// S3/S4 - shared helpers for API routes
// Gets the logged-in user from the session cookie and turns ServiceErrors into HTTP responses

import { NextRequest, NextResponse } from "next/server";
import { checkSessions } from "../authentication_authorisation/session";
import { ServiceError, SessionUser } from "./projectService";

export async function getSessionUser(request: NextRequest): Promise<SessionUser | null> {
    const token = request.cookies.get("sessionToken")?.value;
    if (!token) {
        return null;
    }

    const user = await checkSessions(token);
    if (!user) {
        return null;
    }

    return {
        UserID: user.UserID,
        RoleID: user.RoleID
    };
}

export function handleRouteError(err: unknown): NextResponse {
    if (err instanceof ServiceError) {
        return NextResponse.json(
            { error: err.message },
            { status: err.status }
        );
    }

    if (err instanceof SyntaxError) {
        return NextResponse.json(
            { error: "Invalid request body" },
            { status: 400 }
        );
    }

    console.error(err);
    return NextResponse.json(
        { error: "Something went wrong" },
        { status: 500 }
    );
}
