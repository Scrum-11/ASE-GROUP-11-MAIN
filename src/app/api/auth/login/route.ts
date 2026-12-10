
import { NextResponse } from "next/server";
import { loginUser } from "@/backend/authentication_authorisation/user";
import { createSession } from "@/backend/authentication_authorisation/session";
import { generateTwoFactorCode } from "@/backend/authentication_authorisation/twofactor";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { email, password } = body;

        const result = await loginUser(email, password);

        if (!result.success) {
            return NextResponse.json(result, { status: 401 });
        }

        if (result.twoFactorEnabled) {
            const challengeToken = await generateTwoFactorCode(
                result.userID,
                result.email
            );

            return NextResponse.json({
                success: true,
                requiresTwoFactor: true,
                challengeToken,
                message: "A verification code has been sent to your email."
            });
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
        console.error("Login error:", error);

        const message = error instanceof Error ? error.message : "Login failed.";

        return NextResponse.json(
            { success: false, message },
            { status: 401 }
        );
    }
}
