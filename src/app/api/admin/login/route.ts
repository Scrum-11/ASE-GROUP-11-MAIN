
import { NextResponse } from "next/server";
import { loginAdmin } from "@/backend/admin/admin";
import { createSession } from "@/backend/authentication_authorisation/session";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { email, password } = body;

        const result = await loginAdmin(email, password);

        if (!result.success) {
            return NextResponse.json(result, { status: 401 });
        }

        const token = await createSession(result.userID);

        const response = NextResponse.json(result, { status: 200 });

        response.cookies.set("sessionToken", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60 * 24
        });

        return response;

    } catch (error) {
        console.error("Admin login error:", error);

        const message = error instanceof Error ? error.message : "Login failed.";

        return NextResponse.json(
            { success: false, message },
            { status: 401 }
        );
    }
}
