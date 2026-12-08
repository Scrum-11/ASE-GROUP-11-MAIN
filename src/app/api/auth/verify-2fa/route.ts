import {NextResponse} from "next/server";
import {verifyTwoFactorCode} from "@/backend/authentication_authorisation/twofactor";
import {createSession} from "@/backend/authentication_authorisation/session";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const {challengeToken, code} = body;

        if (!challengeToken || !code) {
            return NextResponse.json({success: false, message: "Challenge token and code are required."}, {status: 400});
        }

        const userID = await verifyTwoFactorCode(challengeToken, code);

        if (!userID) {
            return NextResponse.json({success: false, message: "Invalid or expired code."}, {status: 401});
        }
        const token = await createSession(userID);
        const response = NextResponse.json({success: true, message: "Login successful."});

        response.cookies.set("sessionToken", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60 * 24
        });
        return response;

    } catch (error) {
        console.error("2FA verification error:", error);
        return NextResponse.json({success: false, message: "Something went wrong. Please try again."}, {status: 500});
    }
}